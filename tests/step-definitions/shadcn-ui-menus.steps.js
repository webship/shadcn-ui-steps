'use strict';

// Menus (a drop-down menu of actions, with its checkbox and radio items and its sub-menus) and the command palette (a
// modal with a search field and a list of commands in groups). A menu is named by the button that opens it: Radix
// names the menu by its button (aria-labelledby). An item "A > B" is the item B of the sub-menu A.

const { When, Then } = require('@cucumber/cucumber');
const h = require('./shadcn-ui-helpers');
const { fillLocator } = require('webship-js/tests/step-definitions/webship');

// The menu a button opens: the role menu labelled by the button.
async function menuOf(world, label) {
  const page = world.page;
  const btn = h.button(page, label).first();
  if (await btn.count() === 0) throw h.failure(page, `Expected a button named "${label}" that opens a menu, but the page has none.`);
  const id = await btn.getAttribute('id');
  const menu = id ? page.locator(`[role=menu][aria-labelledby="${h.esc(id)}"]`) : page.getByRole('menu', { name: label, exact: true });
  return { btn, menu };
}

async function openMenu(world, label) {
  const { btn, menu } = await menuOf(world, label);
  if (await menu.count() === 0 || await btn.getAttribute('aria-expanded') !== 'true') await h.click(world, btn, label);
  const done = await h.waitShown(menu, world);
  if (done !== true) throw h.failure(world.page, `Expected the menu of the "${label}" button to open, but it is ${h.describe(done)} after ${h.wait(world) / 1000} seconds.`);
  return menu;
}

const ITEM = '[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]';

// An item of a menu by its text: the start of its name (a shortcut shown beside it is part of its name).
async function itemOf(menu, text) {
  const want = h.clean(text).toLowerCase();
  const items = menu.locator(`:scope > ${ITEM}, :scope > [role=group] > ${ITEM}, :scope > * > ${ITEM}`);
  const n = await items.count();
  for (let i = 0; i < n; i += 1) {
    const own = await items.nth(i).evaluate((el) => {
      const copy = el.cloneNode(true);
      copy.querySelectorAll('[data-slot$=shortcut], kbd').forEach((k) => k.remove());
      return (copy.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    });
    if (own === want) return items.nth(i);
  }
  return null;
}

async function itemsOf(menu) {
  return menu.locator(ITEM).evaluateAll((els) => els.map((el) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('[data-slot$=shortcut], kbd').forEach((k) => k.remove());
    return (copy.textContent || '').replace(/\s+/g, ' ').trim();
  }));
}

// Walk "A > B": open the sub-menu of each item before the last. Returns { item, menu } or throws.
async function walk(world, label, path) {
  const page = world.page;
  let menu = await openMenu(world, label);
  const parts = path.split('>').map((p) => p.trim()).filter(Boolean);
  for (let i = 0; i < parts.length; i += 1) {
    const item = await itemOf(menu, parts[i]);
    if (!item) {
      throw h.failure(page, `Expected the menu of the "${label}" button to have an item "${parts.slice(0, i + 1).join(' > ')}", but it has none.`, { found: (await itemsOf(menu)).join(', ') });
    }
    if (i === parts.length - 1) return { item, menu };
    await item.hover();
    if (await item.getAttribute('aria-expanded') !== 'true') await item.press('ArrowRight');
    const id = await item.getAttribute('id');
    const sub = page.locator(`[role=menu][aria-labelledby="${h.esc(id)}"]`);
    const done = await h.waitShown(sub, world);
    if (done !== true) throw h.failure(page, `Expected the sub-menu "${parts.slice(0, i + 1).join(' > ')}" of the "${label}" button to open, but it is ${h.describe(done)}.`);
    menu = sub;
  }
  throw h.failure(page, `Expected an item to choose in the menu of the "${label}" button, but none was named.`);
}

/**
 * Open the menu of a button by pressing it, then wait until the menu is open and still.
 *
 * Example #1: When I open the menu of the "My account" button
 * Example #2: And we open the menu of the "View options" button
 * Example #3: When I open the menu of the "My account" button
 * Example #4: And I open the menu of the "View options" button
 * Example #5: When we open the menu of the "My account" button
 */
When(/^(?:I |we )?open the menu of the "([^"]*)" button$/, async function (label) {
  await openMenu(this, label);
});

/**
 * Choose an item of the menu of a button (it opens the menu first when it is closed); "A > B" goes through the sub-menu
 * A. Choosing an item closes the menu: the step waits until it is gone.
 *
 * Example #1: When I choose "Profile" in the menu of the "My account" button
 * Example #2: And I choose "Invite users > Email" in the menu of the "My account" button
 * Example #3: When we choose "Activity Bar" in the menu of the "View options" button
 * Example #4: And I choose "Top" in the menu of the "View options" button
 * Example #5: When I choose "Log out" in the menu of the "My account" button
 */
When(/^(?:I |we )?choose "([^"]*)" in the menu of the "([^"]*)" button$/, async function (path, label) {
  const page = this.page;
  const { item } = await walk(this, label, path);
  if (await item.getAttribute('aria-disabled') === 'true') throw h.failure(page, `Expected "${path}" to be a choice in the menu of the "${label}" button, but it is disabled.`);
  await h.click(this, item, path);
  const done = await h.waitGone(page.locator('[role=menu]'), this);
  if (done !== true) throw h.failure(page, `Expected the menu of the "${label}" button to close after choosing "${path}", but it is ${h.describe(done)}.`);
});

/**
 * Check the items of the menu of a button (it opens the menu first when it is closed); "A > B" looks in the sub-menu A.
 *
 * Example #1: Then the menu of the "My account" button should list "Billing"
 * Example #2: And the menu of the "My account" button should list "Invite users > Message"
 * Example #3: Then the menu of the "My account" button should not list "Team"
 * Example #4: And the menu of the "View options" button should list "Status Bar"
 * Example #5: Then the menu of the "View options" button should not list "Sidebar"
 */
Then(/^the menu of the "([^"]*)" button should( not)? list "([^"]*)"$/, async function (label, not, path) {
  let found = true;
  try { await walk(this, label, path); } catch (e) { if (!/but it has none/.test(String(e.message))) throw e; found = false; }
  if (found === !not) return;
  const { menu } = await menuOf(this, label);
  throw h.failure(this.page, `Expected the menu of the "${label}" button ${not ? 'not ' : ''}to list "${path}", but it ${not ? 'does' : 'does not'}.`, { found: (await itemsOf(menu)).join(', ') });
});

/**
 * Check the state of an item of the menu of a button: disabled, or checked (a checkbox item ticked, the chosen radio
 * item). It opens the menu first when it is closed.
 *
 * Example #1: Then "API" should be disabled in the menu of the "My account" button
 * Example #2: And "Billing" should not be disabled in the menu of the "My account" button
 * Example #3: Then "Status Bar" should be checked in the menu of the "View options" button
 * Example #4: And "Activity Bar" should not be checked in the menu of the "View options" button
 * Example #5: Then "Bottom" should be checked in the menu of the "View options" button
 */
Then(/^"([^"]*)" should( not)? be (disabled|checked) in the menu of the "([^"]*)" button$/, async function (path, not, state, label) {
  const { item } = await walk(this, label, path);
  const attr = state === 'disabled' ? 'aria-disabled' : 'aria-checked';
  const is = (await item.getAttribute(attr)) === 'true';
  if (is === !not) return;
  throw h.failure(this.page, `Expected "${path}" ${not ? 'not ' : ''}to be ${state} in the menu of the "${label}" button, but it ${is ? 'is' : 'is not'}.`, { hint: `the item's ${attr} is "${await item.getAttribute(attr)}".` });
});

/**
 * Close the menu of a button with Escape, and wait until it is gone.
 *
 * Example #1: When I close the menu of the "My account" button
 * Example #2: And we close the menu of the "View options" button
 * Example #3: When I close the menu of the "My account" button
 * Example #4: And I close the menu of the "View options" button
 * Example #5: When we close the menu of the "My account" button
 */
When(/^(?:I |we )?close the menu of the "([^"]*)" button$/, async function (label) {
  const page = this.page;
  await menuOf(this, label);
  // Escape closes the innermost open menu: a sub-menu first, then the menu itself.
  const open = page.locator('[role=menu][data-state=open]');
  for (let i = 0; i < 4; i += 1) {
    const before = await open.count();
    if (before === 0) break;
    await page.keyboard.press('Escape');
    await h.waitFor(async () => (await open.count()) < before, this);
  }
  const done = await h.waitGone(page.locator('[role=menu]'), this);
  if (done !== true) throw h.failure(page, `Expected the menu of the "${label}" button to close, but it is ${h.describe(done)}.`);
});

// The command palette: the modal with a command search field (cmdk), or any modal with a combobox and a listbox.
function palette(page) {
  return page.locator(h.MODALS).filter({ has: page.locator('[cmdk-input]') })
    .or(page.locator(h.MODALS).filter({ has: page.getByRole('combobox') }).filter({ has: page.getByRole('listbox') }));
}

async function openPalette(world) {
  const p = palette(world.page);
  const done = await h.waitShown(p, world);
  if (done !== true) throw h.failure(world.page, `Expected the command palette to be open, but it is ${h.describe(done)} after ${h.wait(world) / 1000} seconds.`);
  return p.first();
}

async function commandsOf(p) {
  return p.getByRole('option').evaluateAll((els) => els.map((el) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('[data-slot$=shortcut], kbd').forEach((k) => k.remove());
    return (copy.textContent || '').replace(/\s+/g, ' ').trim();
  }));
}

async function commandOf(p, text) {
  const want = h.clean(text).toLowerCase();
  const all = await commandsOf(p);
  const i = all.findIndex((t) => t.toLowerCase() === want);
  return i < 0 ? null : p.getByRole('option').nth(i);
}

/**
 * Open the command palette with its button, or with keys (Control+K when none are named), and wait until it is open
 * and its search field has the focus.
 *
 * Example #1: When I open the command palette
 * Example #2: And I open the command palette with the "Open command menu" button
 * Example #3: When we open the command palette with the keys "Control+K"
 * Example #4: And I open the command palette with the keys "Meta+K"
 * Example #5: When I open the command palette with the "Open command menu" button
 */
When(/^(?:I |we )?open the command palette(?: with the "([^"]*)" button| with the keys "([^"]*)")?$/, async function (label, keys) {
  const page = this.page;
  if (label) {
    const btn = h.button(page, label).first();
    if (await btn.count() === 0) throw h.failure(page, `Expected a button named "${label}" to open the command palette, but the page has none.`);
    await h.click(this, btn, label);
  } else {
    // A person pressing Control+K types a lower-case k: the app's key handler reads that.
    const combo = (keys || 'Control+K').replace(/\+([A-Z])$/, (m, k) => `+${k.toLowerCase()}`);
    await page.keyboard.press(combo);
  }
  const p = await openPalette(this);
  const done = await h.waitFor(() => p.evaluate((el) => el.contains(document.activeElement)), this);
  if (done !== true) throw h.failure(page, 'Expected the search field of the command palette to have the focus once it opened, but it has not.');
});

/**
 * Type in the search field of the open command palette: its list shows only the commands that match.
 *
 * Example #1: When I search for "bil" in the command palette
 * Example #2: And we search for "Calendar" in the command palette
 * Example #3: When I search for "zzz" in the command palette
 * Example #4: And I search for "set" in the command palette
 * Example #5: When I search for "emoji" in the command palette
 */
When(/^(?:I |we )?search for "([^"]*)" in the command palette$/, async function (text) {
  const p = await openPalette(this);
  const input = p.getByRole('combobox').first();
  await fillLocator(this.page, input, text, 'the search field of the command palette');
  await h.waitFor(async () => (await input.inputValue()) === text, this);
});

/**
 * Check the commands the open command palette lists: one of them, or one under a group heading.
 *
 * Example #1: Then the command palette should list "Calendar"
 * Example #2: And the command palette should not list "Profile"
 * Example #3: Then the command palette should list "Billing" under "Settings"
 * Example #4: And the command palette should list "Search Emoji" under "Suggestions"
 * Example #5: Then the command palette should not list "Calendar" under "Settings"
 */
Then(/^the command palette should( not)? list "([^"]*)"(?: under "([^"]*)")?$/, async function (not, text, group) {
  const page = this.page;
  const p = await openPalette(this);
  let scope = p;
  if (group) {
    scope = p.locator('[cmdk-group]').filter({ has: page.locator('[cmdk-group-heading]').filter({ hasText: h.textRe(group, { exact: true }) }) });
    if (await scope.count() === 0) scope = p.getByRole('group', { name: group, exact: true });
    if (await scope.count() === 0 && !not) {
      throw h.failure(page, `Expected the command palette to have a group "${group}", but it has none.`);
    }
  }
  const done = await h.waitFor(async () => (await scope.count() > 0 && (await commandOf(scope.first(), text)) !== null) === !not, this);
  if (done === true) return;
  const where = group ? ` under "${group}"` : '';
  throw h.failure(page, `Expected the command palette ${not ? 'not ' : ''}to list "${text}"${where}, but it ${not ? 'does' : 'does not'}.`, { found: (await commandsOf(p)).join(', ') || 'no command' });
});

/**
 * Check the text the open command palette shows, as its message when nothing matches.
 *
 * Example #1: Then the command palette should say "No results found."
 * Example #2: And the command palette should say "No results"
 * Example #3: Then the command palette should say "No results found."
 * Example #4: And the command palette should say "Suggestions"
 * Example #5: Then the command palette should say "Settings"
 */
Then(/^the command palette should say "([^"]*)"$/, async function (text) {
  const p = await openPalette(this);
  const re = h.textRe(text);
  const done = await h.waitFor(async () => re.test(h.clean(await p.innerText())), this);
  if (done === true) return;
  throw h.failure(this.page, `Expected the command palette to say "${text}", but it does not.`, { found: h.clean(await p.innerText()).slice(0, 300) });
});

/**
 * Check that a command of the open command palette is disabled (it cannot be run), or not.
 *
 * Example #1: Then "Calculator" should be disabled in the command palette
 * Example #2: And "Calendar" should not be disabled in the command palette
 * Example #3: Then "Calculator" should be disabled in the command palette
 * Example #4: And "Billing" should not be disabled in the command palette
 * Example #5: Then "Profile" should not be disabled in the command palette
 */
Then(/^"([^"]*)" should( not)? be disabled in the command palette$/, async function (text, not) {
  const page = this.page;
  const p = await openPalette(this);
  const cmd = await commandOf(p, text);
  if (!cmd) throw h.failure(page, `Expected the command palette to list "${text}", but it does not.`, { found: (await commandsOf(p)).join(', ') });
  const is = (await cmd.getAttribute('aria-disabled')) === 'true';
  if (is === !not) return;
  throw h.failure(page, `Expected "${text}" ${not ? 'not ' : ''}to be disabled in the command palette, but it ${is ? 'is' : 'is not'}.`);
});

/**
 * Run a command of the open command palette by choosing it; the palette closes and the step waits until it is gone.
 *
 * Example #1: When I run "Billing" from the command palette
 * Example #2: And we run "Calendar" from the command palette
 * Example #3: When I run "Settings" from the command palette
 * Example #4: And I run "Search Emoji" from the command palette
 * Example #5: When I run "Profile" from the command palette
 */
When(/^(?:I |we )?run "([^"]*)" from the command palette$/, async function (text) {
  const page = this.page;
  const p = await openPalette(this);
  const cmd = await commandOf(p, text);
  if (!cmd) throw h.failure(page, `Expected the command palette to list "${text}", to run it, but it does not.`, { found: (await commandsOf(p)).join(', ') || 'no command' });
  if (await cmd.getAttribute('aria-disabled') === 'true') throw h.failure(page, `Expected "${text}" to be a command to run, but it is disabled in the command palette.`);
  await h.click(this, cmd, text);
  const done = await h.waitGone(palette(page), this);
  if (done !== true) throw h.failure(page, `Expected the command palette to close after running "${text}", but it is ${h.describe(done)}.`);
});

/**
 * Check that the command palette is open, or not.
 *
 * Example #1: Then the command palette should be on screen
 * Example #2: And the command palette should not be on screen
 * Example #3: Then the command palette should be on screen
 * Example #4: And the command palette should not be on screen
 * Example #5: Then the command palette should be on screen
 */
Then(/^the command palette should( not)? be on screen$/, async function (not) {
  const page = this.page;
  const done = not ? await h.waitGone(palette(page), this) : await h.waitShown(palette(page), this);
  if (done === true) return;
  throw h.failure(page, `Expected the command palette ${not ? 'not ' : ''}to be open, but it is ${h.describe(done)}.`);
});
