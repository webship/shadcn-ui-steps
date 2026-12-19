'use strict';

// Form validation as the field components show it: an invalid field carries aria-invalid="true" (and its field group
// data-invalid="true"), its error is a text with the role alert in its field group (or one it names with
// aria-describedby or aria-errormessage), and its hint is the description it names with aria-describedby.

const { Then } = require('@cucumber/cucumber');
const h = require('./shadcn-ui-helpers');

async function fieldOf(world, label) {
  const f = await h.field(world.page, label);
  if (!f) throw h.failure(world.page, `Expected a field labelled "${label}", but the page has none.`);
  return f;
}

/**
 * Check that a field is flagged as invalid (aria-invalid, or data-invalid on its field group), or not. The step waits
 * for the form's own check, which runs when the form is sent and again as the field changes.
 *
 * Example #1: Then the "Username" field should be flagged as invalid
 * Example #2: And the "Email" field should not be flagged as invalid
 * Example #3: Then the "Role" field should be flagged as invalid
 * Example #4: And the "Accept terms and conditions" field should be flagged as invalid
 * Example #5: Then the "Bio" field should not be flagged as invalid
 */
Then(/^the "([^"]*)" field should( not)? be flagged as invalid$/, async function (label, not) {
  const f = await fieldOf(this, label);
  const done = await h.waitFor(async () => (await h.invalidOf(f)) === !not, 2000);
  if (done === true) return;
  throw h.failure(this.page, `Expected the "${label}" field ${not ? 'not ' : ''}to be flagged as invalid, but it ${not ? 'is' : 'is not'}.`, { found: `aria-invalid="${await f.getAttribute('aria-invalid')}"` });
});

/**
 * Check the error a field reports (in its field group, or the text it names as its error), or that it shows none.
 *
 * Example #1: Then the "Username" field should report "Username must be at least 2 characters."
 * Example #2: And the "Email" field should report "Enter a valid email address."
 * Example #3: Then the "Role" field should report "Choose a role."
 * Example #4: And the "Accept terms and conditions" field should report "You must accept the terms."
 * Example #5: Then the "Username" field should report no error
 */
Then(/^the "([^"]*)" field should report (?:"([^"]*)"|no error)$/, async function (label, text) {
  const f = await fieldOf(this, label);
  if (text == null) {
    const done = await h.waitFor(async () => (await h.errorsOf(f)).length === 0, 2000);
    if (done === true) return;
    throw h.failure(this.page, `Expected the "${label}" field to report no error, but it reports "${(await h.errorsOf(f)).join('", "')}".`);
  }
  const re = h.textRe(text);
  const done = await h.waitFor(async () => (await h.errorsOf(f)).some((e) => re.test(e)), 2000);
  if (done === true) return;
  const has = await h.errorsOf(f);
  throw h.failure(this.page, `Expected the "${label}" field to report "${text}", but it reports ${has.length ? `"${has.join('", "')}"` : 'no error'}.`);
});

/**
 * Check the hint of a field: the description it names with aria-describedby.
 *
 * Example #1: Then the "Username" field should have the hint "This is your public display name."
 * Example #2: And the "Username" field should have the hint "public display name"
 * Example #3: Then the "Username" field should have the hint "This is your public display name"
 * Example #4: And the "Username" field should have the hint "display name"
 * Example #5: Then the "Username" field should have the hint "public"
 */
Then(/^the "([^"]*)" field should have the hint "([^"]*)"$/, async function (label, text) {
  const f = await fieldOf(this, label);
  const has = await h.describedBy(f);
  if (has.some((t) => h.textRe(text).test(t))) return;
  throw h.failure(this.page, `Expected the "${label}" field to have the hint "${text}", but its descriptions are ${has.length ? `"${has.join('", "')}"` : 'none'}.`);
});

/**
 * Count the errors a form shows (named by its label, aria-label or aria-labelledby).
 *
 * Example #1: Then the "Create account" form should show 4 errors
 * Example #2: And the "Create account" form should show no errors
 * Example #3: Then the "Create account" form should show 1 error
 * Example #4: And the "Create account" form should show 3 errors
 * Example #5: Then the "Create account" form should show no error
 */
Then(/^the "([^"]*)" form should show (\d+|no) errors?$/, async function (name, count) {
  const page = this.page;
  const form = page.getByRole('form', { name, exact: true });
  if (await form.count() === 0) throw h.failure(page, `Expected a form named "${name}", but the page has none.`);
  const want = count === 'no' ? 0 : Number(count);
  const errors = form.first().locator('[data-slot=field-error], [role=alert]');
  const read = async () => (await errors.evaluateAll((els) => els.filter((e) => e.getClientRects().length > 0).map((e) => e.textContent.replace(/\s+/g, ' ').trim())));
  const done = await h.waitFor(async () => (await read()).length === want, 2000);
  if (done === true) return;
  const has = await read();
  throw h.failure(page, `Expected the "${name}" form to show ${want} error(s), but it shows ${has.length}.`, { found: has.join(' | ') || 'no error' });
});
