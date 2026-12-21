'use strict';

// Toasts: the items of the "Notifications" region the toaster draws (a polite live region). A toast is named by its
// title; it has a description and an action button, it closes by itself after its time, and its type (success, error,
// warning, info) is in data-type. And a step that waits for every animation of the page to end.

const { When, Then } = require('@cucumber/cucumber');
const h = require('./shadcn-ui-helpers');

async function titles(page) {
  return page.locator(h.TOASTS).evaluateAll((els) => els.map((e) => ((e.querySelector('[data-title]') || e).textContent || '').replace(/\s+/g, ' ').trim()));
}

async function shownToast(world, title) {
  const t = h.toast(world.page, title);
  const done = await h.waitShown(t, world);
  if (done === true) return t.first();
  throw h.failure(world.page, `Expected the toast "${title}" to be shown, but it is ${h.describe(done)} after ${h.wait(world) / 1000} seconds.`, { found: (await titles(world.page)).join(', ') || 'no toast' });
}

/**
 * Check that a toast is shown (its title, or a text of it), or that none with that text is.
 *
 * Example #1: Then the toast "Event has been created" should be on screen
 * Example #2: And the toast "Account deleted" should be on screen
 * Example #3: Then the toast "Event has been created" should not be on screen
 * Example #4: And the toast "Profile saved" should be on screen
 * Example #5: Then the toast "Account created" should be on screen
 */
Then(/^the toast "([^"]*)" should( not)? be on screen$/, async function (title, not) {
  const page = this.page;
  if (!not) { await shownToast(this, title); return; }
  const done = await h.waitGone(h.toast(page, title), this);
  if (done === true) return;
  throw h.failure(page, `Expected no toast "${title}" to be shown, but it is ${h.describe(done)} after ${h.wait(this) / 1000} seconds.`);
});

/**
 * Check the text of a toast that is shown: its description, or any text in it.
 *
 * Example #1: Then the "Event has been created" toast should say "Sunday, December 03, 2023 at 9:00 AM"
 * Example #2: And the "Account created" toast should say "Welcome, tester."
 * Example #3: Then the "Event has been created" toast should not say "Monday"
 * Example #4: And the "Account created" toast should not say "Goodbye"
 * Example #5: Then the "Event has been created" toast should say "Sunday"
 */
Then(/^the "([^"]*)" toast should( not)? say "([^"]*)"$/, async function (title, not, text) {
  const t = await shownToast(this, title);
  const says = h.textRe(text).test(h.clean(await t.innerText()));
  if (says === !not) return;
  throw h.failure(this.page, `Expected the "${title}" toast ${not ? 'not ' : ''}to say "${text}", but it ${not ? 'does' : 'does not'}.`, { found: h.clean(await t.innerText()) });
});

/**
 * Check the type of a toast that is shown.
 *
 * Example #1: Then the "The upload failed" toast should be marked as an error
 * Example #2: And the "Profile saved" toast should be marked as a success
 * Example #3: Then the "Event has been created" toast should not be marked as an error
 * Example #4: And the "The upload failed" toast should not be marked as a success
 * Example #5: Then the "Profile saved" toast should not be marked as a warning
 */
Then(/^the "([^"]*)" toast should( not)? be marked as an? (error|success|warning|info)$/, async function (title, not, type) {
  const t = await shownToast(this, title);
  const has = await t.getAttribute('data-type');
  if ((has === type) === !not) return;
  throw h.failure(this.page, `Expected the "${title}" toast ${not ? 'not ' : ''}to be marked as ${/^[aeiou]/.test(type) ? 'an' : 'a'} ${type}, but its type is "${has || 'none'}".`);
});

/**
 * Press a button of a toast that is shown (its action, or its close button); the toast closes and the step waits until
 * it is gone.
 *
 * Example #1: When I press "Undo" in the "Event has been created" toast
 * Example #2: And we press "Undo" in the "Event has been created" toast
 * Example #3: When I press "Undo" in the "Event has been created" toast
 * Example #4: And I press "Undo" in the "Event has been created" toast
 * Example #5: When we press "Undo" in the "Event has been created" toast
 */
When(/^(?:I |we )?press "([^"]*)" in the "([^"]*)" toast$/, async function (label, title) {
  const page = this.page;
  const t = await shownToast(this, title);
  const btn = t.getByRole('button', { name: label, exact: true });
  if (await btn.count() === 0) {
    const has = await t.getByRole('button').allInnerTexts();
    throw h.failure(page, `Expected the "${title}" toast to have a button "${label}", but it has none.`, { found: has.map(h.clean).join(', ') || 'no button' });
  }
  await h.click(this, btn, label);
  const done = await h.waitGone(h.toast(page, title), this);
  if (done !== true) throw h.failure(page, `Expected the "${title}" toast to close after "${label}", but it is ${h.describe(done)}.`);
});

/**
 * Wait for a toast that is shown to close by itself (its time runs out), within the budget of the wait.
 *
 * Example #1: Then the "The upload failed" toast should go away by itself
 * Example #2: And the "Profile saved" toast should go away by itself
 * Example #3: Then the "Account deleted" toast should go away by itself
 * Example #4: And the "Event has been created" toast should go away by itself
 * Example #5: Then the "Account created" toast should go away by itself
 */
Then(/^the "([^"]*)" toast should go away by itself$/, async function (title) {
  const page = this.page;
  await shownToast(this, title);
  // Hovering the toaster holds every toast: the pointer is moved off it first.
  await page.mouse.move(1, 1);
  const done = await h.waitGone(h.toast(page, title), this);
  if (done === true) return;
  throw h.failure(page, `Expected the "${title}" toast to go away by itself, but it is still ${h.describe(done)} after ${h.wait(this) / 1000} seconds.`);
});

/**
 * Wait until no animation is running in the page: after a press of webship-js's own, before reading a component that
 * opens or closes with an animation.
 *
 * Example #1: When I wait for the animations to finish
 * Example #2: And we wait for the animations to finish
 * Example #3: When I wait for the animations to finish
 * Example #4: And I wait for the animations to finish
 * Example #5: When we wait for the animations to finish
 */
When(/^(?:I |we )?wait for the animations to finish$/, async function () {
  const done = await h.waitStill(this.page, this);
  if (done === true) return;
  throw h.failure(this.page, `Expected the animations of the page to finish, but some still run after ${h.wait(this) / 1000} seconds.`);
});
