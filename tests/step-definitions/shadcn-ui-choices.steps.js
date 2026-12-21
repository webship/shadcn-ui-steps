'use strict';

// Checkboxes, switches and radio groups: buttons with the role checkbox, switch or radio, named by their label, whose
// state is aria-checked (and data-state "checked" or "unchecked"). A radio group is named by its label.

const { When, Then } = require('@cucumber/cucumber');
const h = require('./shadcn-ui-helpers');

async function control(world, role, name) {
  const page = world.page;
  const c = page.getByRole(role, { name, exact: true, includeHidden: true });
  if (await c.count() === 0) {
    const all = await page.getByRole(role).evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || (e.labels && e.labels[0] && e.labels[0].textContent) || e.id || '').trim()));
    throw h.failure(page, `Expected a ${role} labelled "${name}", but the page has none.`, { found: all.join(', ') || `no ${role}` });
  }
  return c.first();
}

const checked = async (c) => (await c.getAttribute('aria-checked')) === 'true' || (await c.isChecked().catch(() => false));

async function setTo(world, role, name, on, words) {
  const page = world.page;
  const c = await control(world, role, name);
  if (await c.isDisabled()) throw h.failure(page, `Expected the "${name}" ${role} to be one to ${words}, but it is disabled.`);
  if ((await checked(c)) !== on) await h.click(world, c, name);
  const done = await h.waitFor(async () => (await checked(c)) === on, world);
  if (done === true) return;
  throw h.failure(page, `Expected the "${name}" ${role} to be ${on ? 'on' : 'off'} after it was pressed, but its aria-checked is "${await c.getAttribute('aria-checked')}".`);
}

/**
 * Tick or untick a checkbox (nothing happens when it already is), and wait until its state says so.
 *
 * Example #1: When I tick the "Accept terms and conditions" checkbox
 * Example #2: And I untick the "Send me the newsletter" checkbox
 * Example #3: When we tick the "Send me the newsletter" checkbox
 * Example #4: And we untick the "Accept terms and conditions" checkbox
 * Example #5: When I tick the "Send me the newsletter" checkbox
 */
When(/^(?:I |we )?(tick|untick) the "([^"]*)" checkbox$/, async function (action, name) {
  await setTo(this, 'checkbox', name, action === 'tick', action);
});

/**
 * Check that a checkbox is ticked, or not.
 *
 * Example #1: Then the "Send me the newsletter" checkbox should be ticked
 * Example #2: And the "Accept terms and conditions" checkbox should not be ticked
 * Example #3: Then the "Locked option" checkbox should not be ticked
 * Example #4: And the "Send me the newsletter" checkbox should not be ticked
 * Example #5: Then the "Accept terms and conditions" checkbox should be ticked
 */
Then(/^the "([^"]*)" checkbox should( not)? be ticked$/, async function (name, not) {
  const c = await control(this, 'checkbox', name);
  const is = await checked(c);
  if (is === !not) return;
  throw h.failure(this.page, `Expected the "${name}" checkbox ${not ? 'not ' : ''}to be ticked, but it ${is ? 'is' : 'is not'}.`);
});

/**
 * Turn a switch on or off (nothing happens when it already is), and wait until its state says so.
 *
 * Example #1: When I set the "Airplane Mode" switch to on
 * Example #2: And I set the "Airplane Mode" switch to off
 * Example #3: When we set the "Airplane Mode" switch to on
 * Example #4: And we set the "Airplane Mode" switch to off
 * Example #5: When I set the "Airplane Mode" switch to on
 */
When(/^(?:I |we )?set the "([^"]*)" switch to (on|off)$/, async function (name, state) {
  await setTo(this, 'switch', name, state === 'on', `turn ${state}`);
});

/**
 * Check that a switch is on or off.
 *
 * Example #1: Then the "Airplane Mode" switch should be set to on
 * Example #2: And the "Airplane Mode" switch should be set to off
 * Example #3: Then the "Airplane Mode" switch should be set to off
 * Example #4: And the "Airplane Mode" switch should be set to on
 * Example #5: Then the "Airplane Mode" switch should be set to off
 */
Then(/^the "([^"]*)" switch should be set to (on|off)$/, async function (name, state) {
  const c = await control(this, 'switch', name);
  const is = await checked(c);
  if (is === (state === 'on')) return;
  throw h.failure(this.page, `Expected the "${name}" switch to be set to ${state}, but it is ${is ? 'on' : 'off'}.`);
});

/**
 * Check that a checkbox or a switch is disabled (it cannot be changed), or not.
 *
 * Example #1: Then the "Locked option" checkbox should be disabled
 * Example #2: And the "Send me the newsletter" checkbox should not be disabled
 * Example #3: Then the "Airplane Mode" switch should not be disabled
 * Example #4: And the "Locked option" checkbox should be disabled
 * Example #5: Then the "Accept terms and conditions" checkbox should not be disabled
 */
Then(/^the "([^"]*)" (checkbox|switch) should( not)? be disabled$/, async function (name, role, not) {
  const c = await control(this, role, name);
  const is = await c.isDisabled();
  if (is === !not) return;
  throw h.failure(this.page, `Expected the "${name}" ${role} ${not ? 'not ' : ''}to be disabled, but it ${is ? 'is' : 'is not'}.`);
});

async function radioOf(world, choice, group) {
  const page = world.page;
  const g = page.getByRole('radiogroup', { name: group, exact: true, includeHidden: true });
  if (await g.count() === 0) throw h.failure(page, `Expected a radio group labelled "${group}", but the page has none.`);
  const r = g.first().getByRole('radio', { name: choice, exact: true, includeHidden: true });
  if (await r.count() === 0) {
    const all = await g.first().getByRole('radio').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || (e.labels && e.labels[0] && e.labels[0].textContent) || e.value || '').trim()));
    throw h.failure(page, `Expected the "${group}" radio group to have a radio "${choice}", but it has none.`, { found: all.join(', ') });
  }
  return r.first();
}

/**
 * Pick a radio of a radio group, and wait until it is the checked one.
 *
 * Example #1: When I pick "Compact" in the "Density" radio group
 * Example #2: And we pick "Default" in the "Density" radio group
 * Example #3: When I pick "Comfortable" in the "Density" radio group
 * Example #4: And I pick "Compact" in the "Density" radio group
 * Example #5: When we pick "Comfortable" in the "Density" radio group
 */
When(/^(?:I |we )?pick "([^"]*)" in the "([^"]*)" radio group$/, async function (choice, group) {
  const page = this.page;
  const r = await radioOf(this, choice, group);
  if (await r.isDisabled()) throw h.failure(page, `Expected "${choice}" to be a choice of the "${group}" radio group, but it is disabled.`);
  await h.click(this, r, choice);
  const done = await h.waitFor(() => checked(r), this);
  if (done === true) return;
  throw h.failure(page, `Expected "${choice}" to be picked in the "${group}" radio group after it was pressed, but it is not.`);
});

/**
 * Check which radio of a radio group is picked.
 *
 * Example #1: Then "Comfortable" should be picked in the "Density" radio group
 * Example #2: And "Compact" should not be picked in the "Density" radio group
 * Example #3: Then "Compact" should be picked in the "Density" radio group
 * Example #4: And "Default" should not be picked in the "Density" radio group
 * Example #5: Then "Default" should be picked in the "Density" radio group
 */
Then(/^"([^"]*)" should( not)? be picked in the "([^"]*)" radio group$/, async function (choice, not, group) {
  const r = await radioOf(this, choice, group);
  const is = await checked(r);
  if (is === !not) return;
  throw h.failure(this.page, `Expected "${choice}" ${not ? 'not ' : ''}to be picked in the "${group}" radio group, but it ${is ? 'is' : 'is not'}.`);
});
