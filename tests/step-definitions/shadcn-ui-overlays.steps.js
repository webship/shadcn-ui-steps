'use strict';

// Modals (a dialog, or an alert dialog that asks for a confirmation), sheets (a modal at the side of the window),
// popovers and tooltips: opened, read, answered, closed. A modal and a sheet are named by their title; a popover and a
// tooltip by the button they belong to. Each step waits for the component's own state and for its animation to end.

const { When, Then } = require('@cucumber/cucumber');
const h = require('./shadcn-ui-helpers');

async function expectOpen(world, kind, name, locator) {
  const done = await h.waitShown(locator, world);
  if (done === true) return;
  throw h.failure(world.page, `Expected the "${name}" ${kind} to be open, but it is ${h.describe(done)} after ${h.wait(world) / 1000} seconds.`);
}

async function expectClosed(world, kind, name, locator) {
  const done = await h.waitGone(locator, world);
  if (done === true) return;
  throw h.failure(world.page, `Expected the "${name}" ${kind} to be closed, but it is ${h.describe(done)} after ${h.wait(world) / 1000} seconds.`);
}

async function openModal(world, name, kind) {
  const box = h.modal(world.page, name).first();
  if (await box.count() === 0) throw h.failure(world.page, `Expected the "${name}" ${kind} to be open, but it is not in the page.`);
  return box;
}

/**
 * Open a modal or a sheet by pressing the button that opens it, then wait until it is open and still. With no button
 * named, the button has the modal's name.
 *
 * Example #1: When I open the "Edit profile" modal
 * Example #2: And I open the "Are you absolutely sure?" modal with the "Delete account" button
 * Example #3: When I open the "Settings" sheet with the "Open settings" button
 * Example #4: And we open the "Edit profile" modal with the "Edit profile" button
 * Example #5: When I open the "Settings" sheet with the "Open settings" button
 */
When(/^(?:I |we )?open the "([^"]*)" (modal|sheet)(?: with the "([^"]*)" button)?$/, async function (name, kind, by) {
  const page = this.page;
  const label = by || name;
  const control = h.button(page, label).first();
  if (await control.count() === 0) throw h.failure(page, `Expected a button named "${label}" to open the "${name}" ${kind}, but the page has none.`);
  await h.click(this, control, label);
  await expectOpen(this, kind, name, h.modal(page, name));
});

/**
 * Close a modal or a sheet with its own close button ("Close", or "Cancel" when it has no close button), then wait
 * until it is gone. A modal with neither is closed with Escape.
 *
 * Example #1: When I close the "Edit profile" modal
 * Example #2: And I close the "Settings" sheet
 * Example #3: When we close the "Are you absolutely sure?" modal
 * Example #4: And I close the "Edit profile" modal
 * Example #5: When I close the "Settings" sheet
 */
When(/^(?:I |we )?close the "([^"]*)" (modal|sheet)$/, async function (name, kind) {
  const page = this.page;
  const box = await openModal(this, name, kind);
  const close = box.getByRole('button', { name: 'Close', exact: true });
  const cancel = box.getByRole('button', { name: 'Cancel', exact: true });
  if (await close.count() > 0) await h.click(this, close, 'Close');
  else if (await cancel.count() > 0) await h.click(this, cancel, 'Cancel');
  else await page.keyboard.press('Escape');
  await expectClosed(this, kind, name, h.modal(page, name));
});

/**
 * Press Escape in a modal or a sheet, then wait for its answer: it closes.
 *
 * Example #1: When I press Escape in the "Edit profile" modal
 * Example #2: And I press Escape in the "Settings" sheet
 * Example #3: When we press Escape in the "Are you absolutely sure?" modal
 * Example #4: And I press Escape in the "Command Palette" modal
 * Example #5: When I press Escape in the "Edit profile" modal
 */
When(/^(?:I |we )?press Escape in the "([^"]*)" (modal|sheet)$/, async function (name, kind) {
  const page = this.page;
  await openModal(this, name, kind);
  await page.keyboard.press('Escape');
  await expectClosed(this, kind, name, h.modal(page, name));
});

/**
 * Click outside a modal or a sheet (in the top-left corner of the window, on its overlay). A modal that asks for a
 * confirmation stays open: the next step says what is expected.
 *
 * Example #1: When I click outside the "Settings" sheet
 * Example #2: And I click outside the "Edit profile" modal
 * Example #3: When we click outside the "Are you absolutely sure?" modal
 * Example #4: And I click outside the "Settings" sheet
 * Example #5: When I click outside the "Edit profile" modal
 */
When(/^(?:I |we )?click outside the "([^"]*)" (modal|sheet)$/, async function (name, kind) {
  const page = this.page;
  const box = await openModal(this, name, kind);
  const where = await box.boundingBox();
  const x = where && where.x > 10 ? 5 : (page.viewportSize() || { width: 1280 }).width - 5;
  await page.mouse.click(x, 5);
  await h.waitStill(page, this);
});

/**
 * Check that a modal or a sheet is open (shown, and its animation ended), or not open (closed and gone).
 *
 * Example #1: Then the "Edit profile" modal should be on screen
 * Example #2: And the "Settings" sheet should not be on screen
 * Example #3: Then the "Are you absolutely sure?" modal should be on screen
 * Example #4: And the "Edit profile" modal should not be on screen
 * Example #5: Then the "Command Palette" modal should be on screen
 */
Then(/^the "([^"]*)" (modal|sheet) should( not)? be on screen$/, async function (name, kind, not) {
  if (not) await expectClosed(this, kind, name, h.modal(this.page, name));
  else await expectOpen(this, kind, name, h.modal(this.page, name));
});

/**
 * Check the text an open modal or sheet shows (in any case; any run of spaces reads as one).
 *
 * Example #1: Then the "Edit profile" modal should say "Make changes to your profile here."
 * Example #2: And the "Are you absolutely sure?" modal should say "This action cannot be undone."
 * Example #3: Then the "Settings" sheet should say "Change the settings of your workspace here."
 * Example #4: And the "Edit profile" modal should not say "Delete"
 * Example #5: Then the "Settings" sheet should not say "Billing"
 */
Then(/^the "([^"]*)" (modal|sheet) should( not)? say "([^"]*)"$/, async function (name, kind, not, text) {
  const page = this.page;
  const box = await openModal(this, name, kind);
  await expectOpen(this, kind, name, box);
  const re = h.textRe(text);
  const done = await h.waitFor(async () => re.test(h.clean(await box.innerText())) === !not, this);
  if (done === true) return;
  throw h.failure(page, `Expected the "${name}" ${kind} ${not ? 'not ' : ''}to say "${text}", but it ${not ? 'does' : 'does not'}.`, { found: h.clean(await box.innerText()).slice(0, 300) });
});

/**
 * Press a button of an open modal or sheet (named by its text, or its aria-label).
 *
 * Example #1: When I press the "Save changes" button in the "Edit profile" modal
 * Example #2: And I press the "Continue" button in the "Are you absolutely sure?" modal
 * Example #3: When I press the "Cancel" button in the "Are you absolutely sure?" modal
 * Example #4: And we press the "Save settings" button in the "Settings" sheet
 * Example #5: When I press the "Cancel" button in the "Edit profile" modal
 */
When(/^(?:I |we )?press the "([^"]*)" button in the "([^"]*)" (modal|sheet)$/, async function (label, name, kind) {
  const page = this.page;
  const box = await openModal(this, name, kind);
  await expectOpen(this, kind, name, box);
  const btn = box.getByRole('button', { name: label, exact: true });
  if (await btn.count() === 0) {
    const has = await box.getByRole('button').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim()));
    throw h.failure(page, `Expected the "${name}" ${kind} to have a button named "${label}", but it has none.`, { found: has.join(', ') || 'no button' });
  }
  await h.click(this, btn, label);
});

/**
 * Check that a modal asks for a confirmation (its role is alertdialog: a click outside does not close it), or not.
 *
 * Example #1: Then the "Are you absolutely sure?" modal should ask for a confirmation
 * Example #2: And the "Edit profile" modal should not ask for a confirmation
 * Example #3: Then the "Are you absolutely sure?" modal should ask for a confirmation
 * Example #4: And the "Settings" sheet should not ask for a confirmation
 * Example #5: Then the "Command Palette" modal should not ask for a confirmation
 */
Then(/^the "([^"]*)" (modal|sheet) should( not)? ask for a confirmation$/, async function (name, kind, not) {
  const page = this.page;
  const box = await openModal(this, name, kind);
  const role = await box.getAttribute('role');
  if ((role === 'alertdialog') === !not) return;
  throw h.failure(page, `Expected the "${name}" ${kind} ${not ? 'not ' : ''}to ask for a confirmation, but its role is "${role}".`);
});

/**
 * Check that the focus is inside an open modal or sheet (a modal keeps the focus in it).
 *
 * Example #1: Then the focus should be inside the "Edit profile" modal
 * Example #2: And the focus should be inside the "Settings" sheet
 * Example #3: Then the focus should be inside the "Are you absolutely sure?" modal
 * Example #4: And the focus should be inside the "Command Palette" modal
 * Example #5: Then the focus should be inside the "Edit profile" modal
 */
Then(/^the focus should be inside the "([^"]*)" (modal|sheet)$/, async function (name, kind) {
  const page = this.page;
  const box = await openModal(this, name, kind);
  const done = await h.waitFor(() => box.evaluate((el) => el.contains(document.activeElement)), this);
  if (done === true) return;
  const at = await page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()} "${(a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 60)}"` : 'nothing'; });
  throw h.failure(page, `Expected the focus to be inside the "${name}" ${kind}, but it is on ${at}.`);
});

/**
 * Check that the focus is back on a button: the one that opened a modal, a sheet or a popover, once it closed.
 *
 * Example #1: Then the focus should be back on the "Edit profile" button
 * Example #2: And the focus should be back on the "Dimensions" button
 * Example #3: Then the focus should be back on the "Open settings" button
 * Example #4: And the focus should be back on the "Delete account" button
 * Example #5: Then the focus should be back on the "Edit profile" button
 */
Then(/^the focus should be back on the "([^"]*)" button$/, async function (label) {
  const page = this.page;
  const btn = h.button(page, label, ['button', 'combobox']).first();
  if (await btn.count() === 0) throw h.failure(page, `Expected the focus to be back on the "${label}" button, but the page has no button of that name.`);
  const done = await h.waitFor(() => btn.evaluate((el) => el === document.activeElement), this);
  if (done === true) return;
  const at = await page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()} "${(a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 60)}"` : 'nothing'; });
  throw h.failure(page, `Expected the focus to be back on the "${label}" button, but it is on ${at}.`);
});

// The popover a button controls: there only while it is open.
async function popoverOf(world, label) {
  const page = world.page;
  const btn = h.button(page, label, ['button', 'combobox']).first();
  if (await btn.count() === 0) throw h.failure(page, `Expected a button named "${label}" with a popover, but the page has none.`);
  return { btn, panel: await h.controlled(page, btn) };
}

/**
 * Open the popover of a button by pressing it, then wait until the popover is open and still.
 *
 * Example #1: When I open the popover of the "Dimensions" button
 * Example #2: And we open the popover of the "Dimensions" button
 * Example #3: When I open the popover of the "Dimensions" button
 * Example #4: And I open the popover of the "Dimensions" button
 * Example #5: When we open the popover of the "Dimensions" button
 */
When(/^(?:I |we )?open the popover of the "([^"]*)" button$/, async function (label) {
  const page = this.page;
  const { btn } = await popoverOf(this, label);
  if (await btn.getAttribute('aria-expanded') !== 'true') await h.click(this, btn, label);
  const done = await h.waitFor(async () => (await h.shownNow(await h.controlled(page, btn))) === true, this);
  if (done === true) return;
  throw h.failure(page, `Expected the popover of the "${label}" button to be open, but it is ${h.describe(await h.stateOf(await h.controlled(page, btn)))} after ${h.wait(this) / 1000} seconds.`);
});

/**
 * Check that the popover of a button is open, or not.
 *
 * Example #1: Then the popover of the "Dimensions" button should be on screen
 * Example #2: And the popover of the "Dimensions" button should not be on screen
 * Example #3: Then the popover of the "Dimensions" button should be on screen
 * Example #4: And the popover of the "Dimensions" button should not be on screen
 * Example #5: Then the popover of the "Dimensions" button should be on screen
 */
Then(/^the popover of the "([^"]*)" button should( not)? be on screen$/, async function (label, not) {
  const page = this.page;
  const { btn } = await popoverOf(this, label);
  if (not) {
    const done = await h.waitFor(async () => (await btn.getAttribute('aria-expanded')) !== 'true' && (await h.goneNow(page.locator('[data-radix-popper-content-wrapper] [role=dialog]'))) === true, this);
    if (done === true) return;
    throw h.failure(page, `Expected the popover of the "${label}" button to be closed, but it is open.`);
  }
  const done = await h.waitFor(async () => (await h.shownNow(await h.controlled(page, btn))) === true, this);
  if (done === true) return;
  throw h.failure(page, `Expected the popover of the "${label}" button to be open, but it is ${h.describe(await h.stateOf(await h.controlled(page, btn)))} after ${h.wait(this) / 1000} seconds.`);
});

/**
 * Check the text the open popover of a button shows.
 *
 * Example #1: Then the popover of the "Dimensions" button should say "Set the dimensions for the layer."
 * Example #2: And the popover of the "Dimensions" button should not say "Depth"
 * Example #3: Then the popover of the "Dimensions" button should say "Set the dimensions"
 * Example #4: And the popover of the "Dimensions" button should not say "Weight"
 * Example #5: Then the popover of the "Dimensions" button should say "the layer"
 */
Then(/^the popover of the "([^"]*)" button should( not)? say "([^"]*)"$/, async function (label, not, text) {
  const page = this.page;
  const { btn } = await popoverOf(this, label);
  const panel = await h.controlled(page, btn);
  if (await panel.count() === 0) throw h.failure(page, `Expected the popover of the "${label}" button to be open, to read it, but it is closed.`);
  const re = h.textRe(text);
  const says = re.test(h.clean(await panel.innerText()));
  if (says === !not) return;
  throw h.failure(page, `Expected the popover of the "${label}" button ${not ? 'not ' : ''}to say "${text}", but it ${not ? 'does' : 'does not'}.`, { found: h.clean(await panel.innerText()).slice(0, 300) });
});

// The tooltip of a button: what its aria-describedby points at, with the role tooltip.
async function tooltipOf(page, btn) {
  const ids = ((await btn.getAttribute('aria-describedby').catch(() => null)) || '').split(/\s+/).filter(Boolean);
  for (const id of ids) {
    const tip = page.locator(`[id="${h.esc(id)}"]`);
    if (await tip.count() > 0 && await tip.getAttribute('role') === 'tooltip') return tip;
  }
  return page.locator('[data-webship-none]');
}

/**
 * Rest the pointer on a button until its tooltip opens (and its animation ends).
 *
 * Example #1: When I show the tooltip of the "Add to library" button
 * Example #2: And we show the tooltip of the "Add to library" button
 * Example #3: When I show the tooltip of the "Add to library" button
 * Example #4: And I show the tooltip of the "Add to library" button
 * Example #5: When we show the tooltip of the "Add to library" button
 */
When(/^(?:I |we )?show the tooltip of the "([^"]*)" button$/, async function (label) {
  const page = this.page;
  const btn = h.button(page, label).first();
  if (await btn.count() === 0) throw h.failure(page, `Expected a button named "${label}" with a tooltip, but the page has none.`);
  await btn.hover();
  const done = await h.waitFor(async () => (await h.shownNow(await tooltipOf(page, btn))) === true, this);
  if (done === true) return;
  throw h.failure(page, `Expected the tooltip of the "${label}" button to open, but none opened after ${h.wait(this) / 1000} seconds.`);
});

/**
 * Move the pointer away from a button (to the top-left corner of the window): its tooltip closes.
 *
 * Example #1: When I move the pointer away from the "Add to library" button
 * Example #2: And we move the pointer away from the "Add to library" button
 * Example #3: When I move the pointer away from the "Add to library" button
 * Example #4: And I move the pointer away from the "Add to library" button
 * Example #5: When we move the pointer away from the "Add to library" button
 */
When(/^(?:I |we )?move the pointer away from the "([^"]*)" button$/, async function (label) {
  const page = this.page;
  const btn = h.button(page, label).first();
  if (await btn.count() === 0) throw h.failure(page, `Expected a button named "${label}", but the page has none.`);
  await page.mouse.move(1, 1, { steps: 4 });
  await h.waitGone(page.getByRole('tooltip'), this);
});

/**
 * Check the text of the open tooltip of a button.
 *
 * Example #1: Then the tooltip of the "Add to library" button should read "Saves the item to your library"
 * Example #2: And the tooltip of the "Add to library" button should read "Saves the item"
 * Example #3: Then the tooltip of the "Add to library" button should read "your library"
 * Example #4: And the tooltip of the "Add to library" button should read "Saves the item to your library"
 * Example #5: Then the tooltip of the "Add to library" button should read "Saves"
 */
Then(/^the tooltip of the "([^"]*)" button should read "([^"]*)"$/, async function (label, text) {
  const page = this.page;
  const btn = h.button(page, label).first();
  if (await btn.count() === 0) throw h.failure(page, `Expected a button named "${label}" with a tooltip, but the page has none.`);
  const tip = await tooltipOf(page, btn);
  if (await tip.count() === 0) throw h.failure(page, `Expected the tooltip of the "${label}" button to read "${text}", but it has no tooltip open.`);
  const has = h.clean(await tip.innerText());
  if (h.textRe(text).test(has)) return;
  throw h.failure(page, `Expected the tooltip of the "${label}" button to read "${text}", but it reads "${has}".`);
});

const ANY = {
  modal: (page) => page.locator('[role=dialog]:not([data-radix-popper-content-wrapper] *), [role=alertdialog]'),
  sheet: (page) => page.locator('[data-slot=sheet-content], [role=dialog][data-side]:not([data-radix-popper-content-wrapper] *)'),
  popover: (page) => page.locator('[data-radix-popper-content-wrapper] [role=dialog]'),
  menu: (page) => page.locator('[role=menu]'),
  tooltip: (page) => page.locator('[role=tooltip]'),
  toast: (page) => page.locator(h.TOASTS),
};

/**
 * Check that no modal, sheet, popover, menu, tooltip or toast is open: each one there is closed and gone (or the
 * budget of the wait ran out).
 *
 * Example #1: Then no modal should be on screen
 * Example #2: And no sheet should be on screen
 * Example #3: Then no popover should be on screen
 * Example #4: And no menu should be on screen
 * Example #5: Then no tooltip should be on screen
 * Example #6: And no toast should be on screen
 */
Then(/^no (modal|sheet|popover|menu|tooltip|toast) should be on screen$/, async function (kind) {
  const page = this.page;
  const done = await h.waitGone(ANY[kind](page), this);
  if (done === true) return;
  throw h.failure(page, `Expected no ${kind} to be open, but one is ${h.describe(done)} after ${h.wait(this) / 1000} seconds.`);
});
