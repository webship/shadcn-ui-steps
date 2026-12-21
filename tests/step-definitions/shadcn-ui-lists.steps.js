'use strict';

// Pickers (a select box: a button with role combobox that opens a listbox of options) and comboboxes (a button with
// role combobox that opens a popover with a search field and a list of suggestions). Both are named by their label.

const { When, Then } = require('@cucumber/cucumber');
const h = require('./shadcn-ui-helpers');
const { fillLocator } = require('webship-js/tests/step-definitions/webship');

async function trigger(world, label, kind) {
  const c = await h.byLabel(world.page, label, ['combobox']);
  if (!c) throw h.failure(world.page, `Expected a ${kind} labelled "${label}", but the page has none.`);
  return c;
}

const optionText = (els) => els.map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim());

// Open a picker or a combobox and return what it opened: the listbox of a picker, the popover of a combobox.
async function openList(world, label, kind) {
  const page = world.page;
  const btn = await trigger(world, label, kind);
  if (await btn.getAttribute('aria-expanded') !== 'true') await h.click(world, btn, label);
  let box = null;
  const done = await h.waitFor(async () => {
    box = await h.controlled(page, btn);
    return (await h.shownNow(box)) === true;
  }, world);
  if (done !== true) throw h.failure(page, `Expected the "${label}" ${kind} to open, but it is ${h.describe(await h.stateOf(box))} after ${h.wait(world) / 1000} seconds.`);
  return { btn, box };
}

async function closeList(world, btn) {
  if (await btn.getAttribute('aria-expanded') === 'true') {
    await world.page.keyboard.press('Escape');
    await h.waitFor(async () => (await btn.getAttribute('aria-expanded')) !== 'true', world);
    await h.waitStill(world.page, world);
  }
}

async function optionOf(box, text) {
  const want = h.clean(text).toLowerCase();
  const texts = await box.getByRole('option').evaluateAll(optionText);
  const i = texts.findIndex((t) => t.toLowerCase() === want);
  return { option: i < 0 ? null : box.getByRole('option').nth(i), texts };
}

// What a picker or a combobox shows: its text, without the label when it is labelled by both.
async function valueOf(btn) {
  return h.clean(await btn.innerText());
}

/**
 * Pick an option of a picker: open it, choose the option, and wait until the picker closed and shows it.
 *
 * Example #1: When I pick "Banana" in the "Fruit" picker
 * Example #2: And we pick "Tester" in the "Role" picker
 * Example #3: When I pick "Pineapple" in the "Fruit" picker
 * Example #4: And I pick "Designer" in the "Role" picker
 * Example #5: When I pick "Apple" in the "Fruit" picker
 */
When(/^(?:I |we )?pick "([^"]*)" in the "([^"]*)" picker$/, async function (text, label) {
  const page = this.page;
  const { btn, box } = await openList(this, label, 'picker');
  const { option, texts } = await optionOf(box, text);
  if (!option) {
    await closeList(this, btn);
    throw h.failure(page, `Expected the "${label}" picker to offer "${text}", but it offers ${texts.map((t) => `"${t}"`).join(', ') || 'nothing'}.`);
  }
  if (await option.getAttribute('aria-disabled') === 'true') {
    await closeList(this, btn);
    throw h.failure(page, `Expected "${text}" to be a choice of the "${label}" picker, but it is disabled.`);
  }
  await h.click(this, option, text);
  const done = await h.waitFor(async () => (await btn.getAttribute('aria-expanded')) !== 'true' && (await valueOf(btn)).toLowerCase().includes(h.clean(text).toLowerCase()), this);
  if (done === true) { await h.waitStill(page, this); return; }
  throw h.failure(page, `Expected the "${label}" picker to show "${text}" once picked, but it shows "${await valueOf(btn)}".`);
});

/**
 * Check what a picker or a combobox shows: the option chosen, or its placeholder when none is.
 *
 * Example #1: Then the "Fruit" picker should show "Banana"
 * Example #2: And the "Fruit" picker should show "Select a fruit"
 * Example #3: Then the "City" combobox should show "London"
 * Example #4: And the "City" combobox should show "Select a city..."
 * Example #5: Then the "Role" picker should show "Tester"
 */
Then(/^the "([^"]*)" (picker|combobox) should show "([^"]*)"$/, async function (label, kind, text) {
  const btn = await trigger(this, label, kind);
  const want = h.clean(text).toLowerCase();
  const done = await h.waitFor(async () => (await valueOf(btn)).toLowerCase() === want, this);
  if (done === true) return;
  throw h.failure(this.page, `Expected the "${label}" ${kind} to show "${text}", but it shows "${await valueOf(btn)}".`);
});

/**
 * Check the options a picker offers (an option that is disabled is not offered): it opens the picker, reads it and
 * closes it again.
 *
 * Example #1: Then the "Fruit" picker should offer "Blueberry"
 * Example #2: And the "Fruit" picker should not offer "Grapes"
 * Example #3: Then the "Fruit" picker should not offer "Mango"
 * Example #4: And the "Role" picker should offer "Developer"
 * Example #5: Then the "Role" picker should not offer "Manager"
 */
Then(/^the "([^"]*)" picker should( not)? offer "([^"]*)"$/, async function (label, not, text) {
  const page = this.page;
  const { btn, box } = await openList(this, label, 'picker');
  const { option, texts } = await optionOf(box, text);
  const offered = Boolean(option) && (await option.getAttribute('aria-disabled')) !== 'true';
  await closeList(this, btn);
  if (offered === !not) return;
  const why = option && !offered ? ' (it is there, disabled)' : '';
  throw h.failure(page, `Expected the "${label}" picker ${not ? 'not ' : ''}to offer "${text}", but it ${offered ? 'does' : 'does not'}${why}.`, { found: texts.join(', ') || 'no option' });
});

// The search field and the suggestions of an open combobox.
async function searchIn(world, label, text) {
  const page = world.page;
  const { btn, box } = await openList(world, label, 'combobox');
  const input = box.getByRole('combobox').or(box.getByRole('searchbox')).or(box.getByRole('textbox')).first();
  if (await input.count() === 0) throw h.failure(page, `Expected the "${label}" combobox to open a search field, but it has none.`);
  await fillLocator(page, input, text, `the search field of the "${label}" combobox`);
  await h.waitFor(async () => (await input.inputValue()) === text, world);
  await h.waitStill(page, world);
  return { btn, box, input };
}

/**
 * Type in the search field of a combobox (it opens the combobox first): its list shows only the suggestions that
 * match. With "and pick", choose one of them; the combobox closes and shows it.
 *
 * Example #1: When I search "lon" in the "City" combobox
 * Example #2: And I search "lon" in the "City" combobox and pick "London"
 * Example #3: When we search "zzz" in the "City" combobox
 * Example #4: And I search "tok" in the "City" combobox and pick "Tokyo"
 * Example #5: When I search "a" in the "City" combobox
 */
When(/^(?:I |we )?search "([^"]*)" in the "([^"]*)" combobox(?: and pick "([^"]*)")?$/, async function (text, label, pick) {
  const page = this.page;
  const { btn, box } = await searchIn(this, label, text);
  if (!pick) return;
  const { option, texts } = await optionOf(box, pick);
  if (!option) throw h.failure(page, `Expected the "${label}" combobox to suggest "${pick}" for "${text}", but it suggests ${texts.map((t) => `"${t}"`).join(', ') || 'nothing'}.`);
  await h.click(this, option, pick);
  const done = await h.waitFor(async () => (await btn.getAttribute('aria-expanded')) !== 'true', this);
  if (done === true) { await h.waitGone(box, this); return; }
  throw h.failure(page, `Expected the "${label}" combobox to close once "${pick}" was picked, but it is still open.`);
});

/**
 * Check the suggestions of the open combobox for what is typed in it.
 *
 * Example #1: Then the "City" combobox should suggest "London"
 * Example #2: And the "City" combobox should not suggest "Tokyo"
 * Example #3: Then the "City" combobox should suggest "Lisbon"
 * Example #4: And the "City" combobox should not suggest "Paris"
 * Example #5: Then the "City" combobox should suggest "Amman"
 */
Then(/^the "([^"]*)" combobox should( not)? suggest "([^"]*)"$/, async function (label, not, text) {
  const page = this.page;
  const btn = await trigger(this, label, 'combobox');
  const box = await h.controlled(page, btn);
  if (await box.count() === 0) throw h.failure(page, `Expected the "${label}" combobox to be open, to read its suggestions, but it is closed.`);
  const done = await h.waitFor(async () => Boolean((await optionOf(box, text)).option) === !not, this);
  if (done === true) return;
  throw h.failure(page, `Expected the "${label}" combobox ${not ? 'not ' : ''}to suggest "${text}", but it ${not ? 'does' : 'does not'}.`, { found: (await optionOf(box, text)).texts.join(', ') || 'no suggestion' });
});

/**
 * Check the text the open combobox shows, as its message when nothing matches.
 *
 * Example #1: Then the "City" combobox should say "No city found."
 * Example #2: And the "City" combobox should say "No city found"
 * Example #3: Then the "City" combobox should say "No city"
 * Example #4: And the "City" combobox should say "No city found."
 * Example #5: Then the "City" combobox should say "found"
 */
Then(/^the "([^"]*)" combobox should say "([^"]*)"$/, async function (label, text) {
  const page = this.page;
  const btn = await trigger(this, label, 'combobox');
  const box = await h.controlled(page, btn);
  if (await box.count() === 0) throw h.failure(page, `Expected the "${label}" combobox to be open, to read it, but it is closed.`);
  const re = h.textRe(text);
  const done = await h.waitFor(async () => re.test(h.clean(await box.innerText())), this);
  if (done === true) return;
  throw h.failure(page, `Expected the "${label}" combobox to say "${text}", but it does not.`, { found: h.clean(await box.innerText()).slice(0, 200) });
});
