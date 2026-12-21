'use strict';

// Shared helpers for the step files of this pack.
//
// Not a step file: it registers no step definitions. It holds the plumbing the steps use and that a project can
// require for its own steps: how a component is found the way a person reads it (by its role and its label or name),
// and how the steps wait for it.
//
// The components are the ones the shadcn CLI adds to an app on its Radix base. Radix gives them their behaviour and
// their ARIA: a trigger says what it opens (aria-haspopup, aria-expanded, and aria-controls while it is open), the
// content has a role (dialog, alertdialog, menu, listbox, tooltip, tabpanel, region) and is named by its title or by
// its trigger, and every part carries its state in data-state ("open", "closed", "checked", "active" …). The
// components animate in and out with CSS animations (tw-animate-css): a closed overlay keeps its role and data-state
// "closed" until its animation ends, then it leaves the page. The steps read that state and the animations from the
// browser (Element.getAnimations) and wait for them to end, never for a fixed time. While a modal is open, Radix hides
// the rest of the page from assistive technology (aria-hidden): a trigger behind it is found with includeHidden.
// Toasts are drawn by the toaster the CLI adds (sonner): a list in a region named "Notifications", one item per toast,
// with its title, description and action button.
//
// Everything builds on webship-js's own helpers (`friendly`, `failure`, `waitBudget`, `eventually`, `pollPage`,
// `clickLocator`, `fillLocator`), so the steps wait and fail the way the core webship-js steps do. No step sleeps, and
// no wait has a time written in its code.

const webship = require('webship-js/tests/step-definitions/webship');

const { friendly } = webship;

// What to check when a step fails, by what the failure is about: every failure of this pack carries a hint.
const HINTS = [
  [/command palette/, 'the command palette is a dialog with a search field (role combobox) and a list of commands (role option) in groups; it opens with its button, or with the keys the app gives it (Control+K in most apps).'],
  [/tooltip/, 'a tooltip opens when the pointer rests on its button (or the button has the focus); the button points at it with aria-describedby while it is open, and its role is tooltip.'],
  [/popover/, 'a popover is the panel its button controls (aria-controls, set only while it is open); it has no name of its own, so it is named by its button.'],
  [/menu/, 'a menu is named by the button that opens it (its role is menu, aria-labelledby is the button); its items are menuitem, menuitemcheckbox or menuitemradio, named by their text; "A > B" goes through the sub-menu A.'],
  [/modal|sheet/, 'a modal (role dialog, or alertdialog when it asks for a confirmation) and a sheet (a modal at the side of the window) are named by their title.'],
  [/picker/, 'a picker is a select box: a button with role combobox, named by its label; its options (role option) show in a listbox while it is open.'],
  [/combobox/, 'a combobox here is a button with role combobox, named by its label, that opens a popover with a search field and a list of suggestions (role option).'],
  [/accordion item/, 'an accordion item is named by the text of its button (aria-expanded); its content is a region named by that button, there only while it is open.'],
  [/tab/, 'a tab is named by its text (role tab, aria-selected); its panel is the tabpanel it controls (aria-controls); a disabled tab cannot be selected.'],
  [/checkbox|switch|radio/, 'a checkbox, a switch and a radio are buttons with that role, named by their label; their state is aria-checked; a radio group is named by its label (aria-label or aria-labelledby).'],
  [/toast/, 'a toast is an item of the "Notifications" region the toaster draws; it is named by its title; its description and its action button are in it.'],
  [/field|form|error/, 'a field is named by its label; an invalid one carries aria-invalid="true" (its field group data-invalid="true"), and its error (role alert) is in its field group or named by aria-describedby or aria-errormessage.'],
  [/animation/, 'an animation that never ends is a component stuck in a state: check the page.'],
  [/button/, 'a button is named by its text, or by its aria-label when it shows only an icon.'],
];

function failure(page, message, details) {
  const info = { ...(details || {}) };
  if (!info.hint) {
    const found = HINTS.find(([re]) => re.test(message));
    info.hint = found ? found[1] : 'names are read the way a person reads them: check the spelling, and that the page shows it.';
  }
  return webship.failure(page, message, info);
}

// The budget of each wait (milliseconds): a ceiling, not a pause. It is webship-js's waitBudget(world, 'step'):
// WEBSHIP_WAIT_STEP, then worldParameters.timeouts.step, then 10 seconds, kept below the step timeout.
function wait(world) {
  return webship.waitBudget(world, 'step');
}

// A length in ms, or the World (its configured wait).
const lengthOf = (lengthOrWorld) => (typeof lengthOrWorld === 'number' && lengthOrWorld > 0 ? lengthOrWorld : wait(lengthOrWorld));

// The World of a call, when it was given one instead of a length.
const worldOf = (lengthOrWorld) => (lengthOrWorld && typeof lengthOrWorld === 'object' ? lengthOrWorld : undefined);

/**
 * Waits until `read()` gives a value `test` accepts, with webship-js's `eventually`, within a length (ms) or the
 * World's configured wait. Returns true, or false when the wait ran out: the step then fails in its own words with
 * what it read last. (eventually reads an error of read() as "not yet", so what it throws is the wait running out.)
 */
async function until(read, test, lengthOrWorld) {
  try {
    await webship.eventually(worldOf(lengthOrWorld), read, test, { timeout: lengthOf(lengthOrWorld) });
    return true;
  } catch (e) {
    return false;
  }
}

const esc = (s) => String(s).replace(/["\\]/g, '\\$&');

// The text matched the way a person reads it: in any case, and any run of white space as one space.
function textRe(text, { exact = false } = {}) {
  const t = String(text).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return new RegExp(exact ? `^\\s*${t}\\s*$` : t, 'i');
}

// How a text reads: one space for any run of white space, trimmed.
const clean = (t) => String(t || '').replace(/[\s\u200b]+/g, ' ').trim();

// What an element is doing, read in the page: { shown, state, moving }. `moving` counts the finite animations running
// on it or in it (an endless one, a spinner's, does not count).
async function stateOf(locator) {
  // evaluateAll reads the element as it is now (no wait): one that left the page reads as gone.
  const states = await locator.evaluateAll((els) => els.slice(0, 1).map((el) => {
    const boxed = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const visible = (e) => e.isConnected && !e.hidden && (boxed(e) || [...e.querySelectorAll('*')].some(boxed));
    const moving = (el.getAnimations ? el.getAnimations({ subtree: true }) : [])
      .filter((a) => a.playState === 'running' && (!a.effect || !a.effect.getTiming || a.effect.getTiming().iterations !== Infinity)).length;
    return { shown: visible(el), state: el.getAttribute('data-state'), moving };
  }));
  return states[0] || { shown: false, gone: true, state: null, moving: 0 };
}

// The first element of `locator` read now: true when it is shown, not closing, and still; else the state seen.
async function shownNow(locator) {
  if (await locator.count() === 0) return { shown: false, gone: true };
  const state = await stateOf(locator.first());
  return state.shown && state.state !== 'closed' && state.moving === 0 ? true : state;
}

// `locator` read now: true when no element of it is shown and none is moving (removed, or hidden and still); else
// the state of the first one still there.
async function goneNow(locator) {
  const n = await locator.count();
  for (let i = 0; i < n; i += 1) {
    const state = await stateOf(locator.nth(i));
    if (state.shown || state.moving > 0) return state;
  }
  return true;
}

// Wait until the first element of `locator` is shown, not closing, and still, within a length (ms) or the World's
// wait. Returns true, or the last state seen.
async function waitShown(locator, lengthOrWorld) {
  let last = { shown: false, gone: true };
  return (await until(async () => { last = await shownNow(locator); return last; }, (v) => v === true, lengthOrWorld)) ? true : last;
}

// Wait until no element of `locator` is shown and none is moving: closed and gone. Returns true, or the last state.
async function waitGone(locator, lengthOrWorld) {
  let last = { shown: true };
  return (await until(async () => { last = await goneNow(locator); return last; }, (v) => v === true, lengthOrWorld)) ? true : last;
}

// Wait until `check` (an async function) returns true; returns true, or its last answer.
async function waitFor(check, lengthOrWorld) {
  let last;
  return (await until(async () => { last = await check().catch((e) => e); return last; }, (v) => v === true, lengthOrWorld)) ? true : last;
}

// No finite animation running anywhere in the page, read in the page with webship-js's pollPage. Returns true or false.
async function waitStill(page, lengthOrWorld) {
  return webship.pollPage(page, () => document.getAnimations()
    .filter((a) => a.playState === 'running' && (!a.effect || !a.effect.getTiming || a.effect.getTiming().iterations !== Infinity)).length === 0,
  null, lengthOf(lengthOrWorld));
}

// Click a located element with webship-js's clickLocator (the one visible match, Playwright's actionability, a
// failure that says why not), within the World's lookup length.
async function click(world, locator, name, hint) {
  await webship.clickLocator(world.page, locator, name, { world, hint });
}

// How a state reads in a failure.
function describe(state) {
  if (state === true) return 'as expected';
  if (!state || state.gone) return 'not in the page';
  if (!state.shown) return 'in the page but hidden';
  if (state.state === 'closed') return 'closing';
  if (state.moving) return `still moving (${state.moving} animation(s) running)`;
  return 'shown';
}

// The modals of a page: role dialog, or alertdialog for one that asks for a confirmation.
const MODALS = '[role=dialog], [role=alertdialog]';

// A modal (or a sheet) by its name (its title), else by a heading in it.
function modal(page, name) {
  const all = page.locator(MODALS);
  const named = page.getByRole('dialog', { name, exact: true }).or(page.getByRole('alertdialog', { name, exact: true }));
  const byHeading = all.filter({ has: page.getByRole('heading', { name, exact: true }) });
  return named.or(byHeading);
}

// A button by its name, also behind an open modal (Radix hides the rest of the page with aria-hidden). With `roles`,
// an element of one of those roles (a picker's trigger is a combobox).
function button(page, name, roles = ['button']) {
  let found = null;
  for (const role of roles) {
    const one = page.getByRole(role, { name, exact: true, includeHidden: true });
    found = found ? found.or(one) : one;
  }
  return found;
}

// The element a control points at with aria-controls (set by Radix only while what it controls is open), or a locator
// that finds nothing.
async function controlled(page, control) {
  const id = await control.getAttribute('aria-controls').catch(() => null);
  return page.locator(id ? `[id="${esc(id)}"]` : '[data-webship-none]');
}

// A control (of one of `roles`) by its label: its accessible name, or, when its name is its label and its value (a
// combobox labelled by both), the first element it is labelled by, or its <label>. Returns a locator, or null.
async function byLabel(page, label, roles) {
  const want = clean(label).toLowerCase().replace(/\s*[*:]\s*$/, '');
  for (const role of roles) {
    const named = page.getByRole(role, { name: label, exact: true, includeHidden: true });
    if (await named.count() > 0) return named.first();
  }
  for (const role of roles) {
    const all = page.getByRole(role, { includeHidden: true });
    const n = await all.count();
    for (let i = 0; i < n; i += 1) {
      const c = all.nth(i);
      const own = await c.evaluate((el) => {
        const tidy = (t) => String(t || '').replace(/[\s\u200b]+/g, ' ').replace(/\s*[*:]\s*$/, '').trim().toLowerCase();
        if (el.getAttribute('aria-label')) return tidy(el.getAttribute('aria-label'));
        const ids = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
        if (ids.length) return tidy((document.getElementById(ids[0]) || {}).textContent);
        if (el.labels && el.labels.length) return tidy(el.labels[0].textContent);
        return '';
      }).catch(() => '');
      if (own === want) return c;
    }
  }
  return null;
}

// A field by its label: a text box, a text area, a picker, a checkbox, a switch or a radio, whatever its kind.
async function field(page, label) {
  const byOwnLabel = page.getByLabel(label, { exact: true });
  if (await byOwnLabel.count() > 0) return byOwnLabel.first();
  return byLabel(page, label, ['textbox', 'combobox', 'spinbutton', 'checkbox', 'switch', 'radiogroup', 'searchbox']);
}

// The texts an element points at with aria-describedby and aria-errormessage.
async function describedBy(locator) {
  return locator.evaluate((el) => ['aria-describedby', 'aria-errormessage']
    .flatMap((a) => (el.getAttribute(a) || '').split(/\s+/)).filter(Boolean)
    .map((id) => ((document.getElementById(id) || {}).textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean)).catch(() => []);
}

// The errors shown for a field: its field group's error (role alert), and the texts it points at as its error.
async function errorsOf(locator) {
  return locator.evaluate((el) => {
    const group = el.closest('[data-slot=field], [role=group], fieldset') || el.parentElement;
    const shown = (e) => e.getClientRects().length > 0;
    const own = group ? [...group.querySelectorAll('[data-slot=field-error], [role=alert]')].filter(shown).map((e) => e.textContent) : [];
    const pointed = (el.getAttribute('aria-errormessage') || '').split(/\s+/).filter(Boolean).map((id) => (document.getElementById(id) || {}).textContent || '');
    return [...own, ...pointed].map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  }).catch(() => []);
}

// Is a field marked as invalid: aria-invalid on it, or data-invalid on its field group.
async function invalidOf(locator) {
  return locator.evaluate((el) => el.getAttribute('aria-invalid') === 'true'
    || Boolean(el.closest('[data-slot=field][data-invalid=true], [data-invalid=true][role=group]'))).catch(() => false);
}

// The toasts of a page, and one by its title.
const TOASTS = '[data-sonner-toast]';
function toast(page, title) {
  return page.locator(TOASTS).filter({ has: page.locator('[data-title]').filter({ hasText: textRe(title, { exact: true }) }) })
    .or(page.locator(TOASTS).filter({ hasText: textRe(title) }));
}

module.exports = {
  wait, until, shownNow, goneNow, click, esc, textRe, clean, stateOf, waitShown, waitGone, waitFor, waitStill, describe,
  MODALS, modal, button, controlled, byLabel, field, describedBy, errorsOf, invalidOf, TOASTS, toast,
  friendly, failure,
};

// Deprecated, kept for 2.0.x: WAIT is wait() without a World (WEBSHIP_WAIT_STEP, or 10 seconds);
// sleep() is no longer used by any step (a step waits on what the page shows, never for a time): it is webship-js's
// waitOut, the one sanctioned wall-clock wait, for a project step that still calls it.
Object.defineProperty(module.exports, 'WAIT', { enumerable: true, get: () => wait(undefined) });
module.exports.sleep = (ms) => webship.waitOut(undefined, ms, 'a pause');
