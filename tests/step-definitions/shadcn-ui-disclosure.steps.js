'use strict';

// Tabs (role tab, aria-selected, the tabpanel each controls) and accordion items (a button with aria-expanded whose
// content is a region named by it, there only while it is open).

const { When, Then } = require('@cucumber/cucumber');
const h = require('./shadcn-ui-helpers');

async function tabOf(world, name) {
  const tab = world.page.getByRole('tab', { name, exact: true, includeHidden: true });
  if (await tab.count() === 0) {
    const all = await world.page.getByRole('tab').allInnerTexts();
    throw h.failure(world.page, `Expected a tab named "${name}", but the page has none.`, { found: all.map(h.clean).join(', ') || 'no tab' });
  }
  return tab.first();
}

/**
 * Show a tab by pressing it, and wait until it is the open tab (selected) and its panel is shown.
 *
 * Example #1: When I show the "Password" tab
 * Example #2: And we show the "Account" tab
 * Example #3: When I show the "Password" tab
 * Example #4: And I show the "Account" tab
 * Example #5: When we show the "Password" tab
 */
When(/^(?:I |we )?show the "([^"]*)" tab$/, async function (name) {
  const page = this.page;
  const tab = await tabOf(this, name);
  if (await tab.isDisabled()) throw h.failure(page, `Expected the "${name}" tab to be one to show, but it is disabled.`);
  await h.click(this, tab, name);
  const done = await h.waitFor(async () => (await tab.getAttribute('aria-selected')) === 'true'
    && (await h.shownNow(await h.controlled(page, tab))) === true, this);
  if (done === true) return;
  throw h.failure(page, `Expected the "${name}" tab to be the open tab with its panel shown, but its aria-selected is "${await tab.getAttribute('aria-selected')}".`);
});

/**
 * Check the state of a tab: the open tab (selected: its panel is the one shown), or available (not disabled: it can
 * be shown).
 *
 * Example #1: Then the "Account" tab should be the open tab
 * Example #2: And the "Password" tab should not be the open tab
 * Example #3: Then the "Team" tab should not be available
 * Example #4: And the "Password" tab should be available
 * Example #5: Then the "Password" tab should be the open tab
 */
Then(/^the "([^"]*)" tab should( not)? be (the open tab|available)$/, async function (name, not, state) {
  const page = this.page;
  const tab = await tabOf(this, name);
  const read = async () => (state === 'available' ? !(await tab.isDisabled()) : (await tab.getAttribute('aria-selected')) === 'true');
  const done = await h.waitFor(async () => (await read()) === !not, this);
  if (done === true) return;
  const why = state === 'available' ? ` (it is ${not ? 'enabled' : 'disabled'})` : '';
  throw h.failure(page, `Expected the "${name}" tab ${not ? 'not ' : ''}to be ${state}, but it ${not ? 'is' : 'is not'}${why}.`);
});

/**
 * Check the text of the panel of a tab (the tab must be selected: only its panel is shown).
 *
 * Example #1: Then the "Account" tab panel should say "Make changes to your account here."
 * Example #2: And the "Password" tab panel should say "Change your password here."
 * Example #3: Then the "Account" tab panel should not say "Current password"
 * Example #4: And the "Password" tab panel should not say "Display name"
 * Example #5: Then the "Password" tab panel should say "Current password"
 */
Then(/^the "([^"]*)" tab panel should( not)? say "([^"]*)"$/, async function (name, not, text) {
  const page = this.page;
  const tab = await tabOf(this, name);
  const panel = await h.controlled(page, tab);
  if (await panel.count() === 0 || (await h.stateOf(panel)).shown !== true) {
    throw h.failure(page, `Expected the panel of the "${name}" tab to be shown, to read it, but it is not: show the tab first.`);
  }
  const says = h.textRe(text).test(h.clean(await panel.innerText()));
  if (says === !not) return;
  throw h.failure(page, `Expected the "${name}" tab panel ${not ? 'not ' : ''}to say "${text}", but it ${not ? 'does' : 'does not'}.`, { found: h.clean(await panel.innerText()).slice(0, 300) });
});

async function accordionButton(world, name) {
  const page = world.page;
  const btn = page.getByRole('button', { name, exact: true, includeHidden: true }).and(page.locator('[aria-expanded]'));
  if (await btn.count() === 0) throw h.failure(page, `Expected an accordion item named "${name}", but the page has no button of that name that opens and closes something.`);
  return btn.first();
}

const regionOf = (page, btn) => btn.getAttribute('id').then((id) => (id ? page.locator(`[role=region][aria-labelledby="${h.esc(id)}"], [aria-labelledby="${h.esc(id)}"][data-state]`) : page.locator('[data-webship-none]')));

/**
 * Open or close an accordion item by pressing its button, and wait until its content is shown, or closed and gone.
 *
 * Example #1: When I open the "Is it accessible?" accordion item
 * Example #2: And I close the "Is it accessible?" accordion item
 * Example #3: When we open the "Is it styled?" accordion item
 * Example #4: And we close the "Is it styled?" accordion item
 * Example #5: When I open the "Is it animated?" accordion item
 */
When(/^(?:I |we )?(open|close) the "([^"]*)" accordion item$/, async function (action, name) {
  const page = this.page;
  const btn = await accordionButton(this, name);
  const open = (await btn.getAttribute('aria-expanded')) === 'true';
  if (open !== (action === 'open')) await h.click(this, btn, name);
  const region = await regionOf(page, btn);
  const done = action === 'open'
    ? await h.waitFor(async () => (await btn.getAttribute('aria-expanded')) === 'true' && (await h.shownNow(region)) === true, this)
    : await h.waitFor(async () => (await btn.getAttribute('aria-expanded')) === 'false' && (await h.goneNow(region)) === true, this);
  if (done === true) return;
  throw h.failure(page, `Expected the "${name}" accordion item to ${action}, but its aria-expanded is "${await btn.getAttribute('aria-expanded')}" after ${h.wait(this) / 1000} seconds.`);
});

/**
 * Check that an accordion item is open (its content shown) or closed.
 *
 * Example #1: Then the "Is it accessible?" accordion item should be open
 * Example #2: And the "Is it styled?" accordion item should be closed
 * Example #3: Then the "Is it animated?" accordion item should be closed
 * Example #4: And the "Is it styled?" accordion item should be open
 * Example #5: Then the "Is it accessible?" accordion item should be closed
 */
Then(/^the "([^"]*)" accordion item should be (open|closed)$/, async function (name, state) {
  const page = this.page;
  const btn = await accordionButton(this, name);
  const want = state === 'open' ? 'true' : 'false';
  const done = await h.waitFor(async () => (await btn.getAttribute('aria-expanded')) === want, this);
  if (done === true) return;
  throw h.failure(page, `Expected the "${name}" accordion item to be ${state}, but it is ${state === 'open' ? 'closed' : 'open'}.`);
});

/**
 * Check the text of an open accordion item.
 *
 * Example #1: Then the "Is it accessible?" accordion item should say "It adheres to the WAI-ARIA design pattern."
 * Example #2: And the "Is it styled?" accordion item should say "default styles"
 * Example #3: Then the "Is it accessible?" accordion item should not say "animated"
 * Example #4: And the "Is it animated?" accordion item should say "animated by default"
 * Example #5: Then the "Is it styled?" accordion item should not say "WAI-ARIA"
 */
Then(/^the "([^"]*)" accordion item should( not)? say "([^"]*)"$/, async function (name, not, text) {
  const page = this.page;
  const btn = await accordionButton(this, name);
  const region = await regionOf(page, btn);
  if (await region.count() === 0 || (await h.stateOf(region.first())).shown !== true) {
    throw h.failure(page, `Expected the "${name}" accordion item to be open, to read it, but it is closed.`);
  }
  const says = h.textRe(text).test(h.clean(await region.first().innerText()));
  if (says === !not) return;
  throw h.failure(page, `Expected the "${name}" accordion item ${not ? 'not ' : ''}to say "${text}", but it ${not ? 'does' : 'does not'}.`, { found: h.clean(await region.first().innerText()).slice(0, 300) });
});
