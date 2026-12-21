<p align="center"><img src="https://raw.githubusercontent.com/webship/shadcn-ui-steps/2.0.x/assets/logo.svg" alt="shadcn/ui logo" width="96"></p>

# shadcn-ui-steps

<!-- links:start -->
**Links:** [npm](https://www.npmjs.com/package/@webship-js/shadcn-ui-steps) · [GitHub](https://github.com/webship/shadcn-ui-steps) · [Issues](https://github.com/webship/shadcn-ui-steps/issues) · [Releases](https://github.com/webship/shadcn-ui-steps/releases) · [Docs](https://webship.co/docs/webship-js/2.0.x/shadcn-ui-step-definitions) · [Webship-js](https://webship.co/docs/webship-js/2.0.x)
<!-- links:end -->

Cucumber step definitions for apps built with shadcn/ui on its Radix base, for
[webship-js](https://webship.co/docs/webship-js/2.0.x), a BDD browser automation harness built on Playwright and
Cucumber-js.

shadcn/ui is a set of accessible React components that its CLI copies into an app (`npx shadcn add dialog`), built on
Radix primitives and styled with Tailwind CSS. Radix gives each component its behaviour and its ARIA. The steps work on
the components as a person sees them, by their roles and their labels (never by their classes), and wait on what the
components themselves say: their ARIA, their `data-state`, the end of their animations. They never wait a fixed time,
and no step phrase names the component set.

Covered: modals (dialog and alert dialog) and sheets, menus with checkbox and radio items and sub-menus, pickers (the
select box), comboboxes and the command palette, tabs, accordion items, popovers, tooltips, toasts, checkboxes,
switches and radio groups, and form validation messages.

Proven on shadcn CLI 4.24.1 (style `radix-nova`), radix-ui 1.9.1, sonner 2.0.8, cmdk 1.1.1, React 19.3 and Vite 8,
with react-hook-form 7.94 and zod 4.6 for the form.

## From nothing to a green run

What the machine needs: git, and Node.js 24 or later with npm. The demo is a static app: no database, no account.

**1. The app.** The pack's own build script (the one CI runs) installs the pack's components demo from its lock and
builds it; its serve script serves the production build. It takes a minute.

```bash
git clone https://github.com/webship/shadcn-ui-steps.git
bash shadcn-ui-steps/.github/scripts/build-demo.sh
bash shadcn-ui-steps/.github/scripts/serve-demo.sh 8542 &
```

The demo answers at `http://127.0.0.1:8542`.

In the [Webship Workspace](https://github.com/webship/workspace), which is container-based (DDEV by default), its
shadcn/ui plugin builds the same demo instead, in the app's own container, in a sites folder of the workspace (`dev/`
here; `test/`, `sandboxes/` and `demos/` work the same):

```bash
bash core/scripts/plugins.sh --require shadcn-ui --with-needs
bash core/scripts/plugins.sh --activate shadcn-ui --with-needs
bash core/scripts/plugins.sh --install shadcn-ui
bash dev/cmd-shadcn-ui-project.sh shadcnsite --install
```

That app answers at `https://shadcnsite.ddev.site`. It has no accounts: there is nothing to sign in to. The
workspace's own testing setup (`bash dev/cmd-tools-testing.sh shadcnsite`) then does steps 2 to 4 for it, with a first
feature of the plugin's.

**2. A test project.**

```bash
mkdir shadcn-tests && cd shadcn-tests
npm init -y
npm install --save-dev webship-js @webship-js/shadcn-ui-steps
npx init-webship-js
```

`npx init-webship-js` writes `cucumber.js`, `playwright.config.ts`, the `tests/` folders with a first feature and the
`npm test` scripts, and installs Chromium. npm usually runs it already when it installs webship-js; a second run
changes nothing.

**3. `cucumber.js`.** Replace the file with the wiring of the pack: the step files of webship-js and of the pack, and
the address of the app.

```javascript
module.exports = {
  default: {
    requireModule: ['tsx/cjs'],
    require: [
      'node_modules/webship-js/tests/step-definitions/**/*.js',
      'node_modules/@webship-js/shadcn-ui-steps/tests/step-definitions/*.js',
      'tests/step-definitions/**/*.js',
    ],
    paths: ['tests/features/**/*.feature'],
    tags: 'not @wip and not @must-fail',
    format: ['@cucumber/pretty-formatter', 'json:tests/reports/cucumber_report.json'],
    worldParameters: {
      launchUrl: process.env.LAUNCH_URL || 'http://127.0.0.1:8542',
      // The waits webship-js adds around each page, scenario and step (milliseconds).
      minWaitTime: { page: 3000, before_scenario: 0, after_scenario: 0, before_step: 0, after_step: 0 },
      // The ceilings of the waits of the steps, in ms (webship-js's waitBudget; WEBSHIP_WAIT_LOOKUP, _STEP and _PAGE win).
      timeouts: { lookup: 5000, step: 10000, page: 30000 },
    },
  },
};
```

The demo logs no browser error, so no console noise is ignored.

**4. A first feature**, `tests/features/first-run.feature`:

```gherkin
Feature: First run
  Scenario: A modal opened, read and closed
    Given I go to "/"
    When I open the "Edit profile" modal
    Then the "Edit profile" modal should say "Make changes to your profile here."
    When I press Escape in the "Edit profile" modal
    Then no modal should be on screen
    And the focus should be back on the "Edit profile" button

  Scenario: An option picked and a form checked
    Given I go to "/"
    When I pick "Banana" in the "Fruit" picker
    Then the "Fruit" picker should show "Banana"
    When I press "Create account"
    Then the "Username" field should report "Username must be at least 2 characters."
```

**5. Run it.** Set `LAUNCH_URL` to the app's address: the Workspace's app is at another one than the demo's.

```bash
LAUNCH_URL=http://127.0.0.1:8542 npm test
LAUNCH_URL=https://shadcnsite.ddev.site npm test     # the app the Workspace built
```

A green first run prints every step, then the summary (the starter feature of `npx init-webship-js` and the two
scenarios above, passed) and the HTML report it wrote:

```
3 scenarios (3 passed)
13 steps (13 passed)
[webship-js] HTML report → …/shadcn-tests/tests/reports/cucumber_report.html
```

From there, copy the features of [`tests/features/demo/`](tests/features/demo/) (they also ship in the package, under
`node_modules/@webship-js/shadcn-ui-steps/tests/features/demo/`): together they use every step of the pack.

## Requirements

- Node.js 24 or newer.
- webship-js 2.0.21 or newer.
- An app with shadcn/ui components on the Radix base (`radix-ui`, or the `@radix-ui/react-*` packages), and the
  toaster the CLI adds (`sonner`) for the toast steps.

## How the steps find things and wait

- **Names.** A component is named the way a person reads it:
  - a modal or a sheet by its title (Radix labels the content with it: `aria-labelledby`);
  - a menu by the button that opens it (Radix labels the menu with it), an item by its text, a shortcut shown beside
    it left out; `"Invite users > Email"` goes through the sub-menu;
  - a popover and a tooltip by the button they belong to (the popover is what the button controls, `aria-controls`;
    the tooltip what it is described by, `aria-describedby`);
  - a picker, a combobox, a field, a checkbox, a switch and a radio group by their label; a combobox labelled by its
    label *and* its value (as the docs' example does) is found by its label alone;
  - a tab and an accordion item by their text, a toast by its title, a form by its name.
- **State.** Every part carries its state in `data-state` (`open`, `closed`, `checked`, `active` …) and in its ARIA
  (`aria-expanded`, `aria-selected`, `aria-checked`, `aria-disabled`, `aria-invalid`). The steps read the ARIA first.
- **Animations.** The components animate in and out (CSS animations). A closing overlay keeps its role and
  `data-state="closed"` until its animation ends, then leaves the page. Each step waits for the state it wants and for
  the animations of the component to end (`Element.getAnimations()`), never for a fixed time.
- **How long.** Each wait has a ceiling, never a pause: webship-js's `waitBudget`, `worldParameters.timeouts.step`
  (10 seconds by default; `WEBSHIP_WAIT_STEP` wins), and a click waits for its element the lookup length
  (`timeouts.lookup`, 5 seconds). The waits are webship-js's own (`eventually`, `pollPage`), a click goes through
  `clickLocator` and a search field is filled with `fillLocator`, so a step that cannot act says why.
- **The page behind a modal.** While a modal or a sheet is open, Radix hides the rest of the page from assistive
  technology (`aria-hidden`): the steps find a trigger behind it all the same, to check that the focus is back on it.
- **Controls only while open.** Radix sets a trigger's `aria-controls` only while what it controls is open, and drops a
  closed accordion item's content from the page: a closed popover, list or item reads as "not in the page".
- **Toasts.** The toaster is a polite live region named "Notifications"; each toast is an item of it with its title,
  its description, its type (`data-type`) and its action button.
- **Form errors.** The field components mark an invalid control with `aria-invalid="true"` and its field group with
  `data-invalid="true"`, and show the error as a `role="alert"` text in the field group; a field's hint is the text it
  names with `aria-describedby`.

Every failure says what was expected, what was found, the page, and a hint.

## JavaScript

The components are drawn by JavaScript: without it there is nothing to test. The suite runs in a browser with
JavaScript, and fails a scenario on any error the page raises.

## Users and roles

None: the apps this covers need no sign-in, so no account is needed.

## Steps

### `shadcn-ui-overlays.steps.js` (17)

| Step | What it does |
| --- | --- |
| `When I open the "…" modal\|sheet [with the "…" button]` | Clicks the button, waits until it is open and still |
| `When I close the "…" modal\|sheet` | Its "Close" button, else "Cancel", else Escape; waits until it is gone |
| `When I press Escape in the "…" modal\|sheet` | Escape, then waits until it is gone |
| `When I click outside the "…" modal\|sheet` | Clicks a corner of the window, waits for the animations |
| `Then the "…" modal\|sheet should [not] be on screen` | Open and still, or gone |
| `Then the "…" modal\|sheet should [not] say "…"` | A text it shows |
| `When I press the "…" button in the "…" modal\|sheet` | A button of it, by its name |
| `Then the "…" modal\|sheet should [not] ask for a confirmation` | Its role is `alertdialog` |
| `Then the focus should be inside the "…" modal\|sheet` | The focus is in it |
| `Then the focus should be back on the "…" button` | The focus is on that button |
| `When I open the popover of the "…" button` | Clicks the button, waits for what it controls |
| `Then the popover of the "…" button should [not] be on screen` | Open and still, or gone |
| `Then the popover of the "…" button should [not] say "…"` | A text of the open popover |
| `When I show the tooltip of the "…" button` | Rests the pointer on it until its tooltip is open |
| `When I move the pointer away from the "…" button` | The tooltip closes |
| `Then the tooltip of the "…" button should read "…"` | The tooltip it is described by |
| `Then no modal\|sheet\|popover\|menu\|tooltip\|toast should be on screen` | None is |

### `shadcn-ui-menus.steps.js` (12)

| Step | What it does |
| --- | --- |
| `When I open the menu of the "…" button` | Clicks it, waits until its menu is open and still |
| `When I choose "…" in the menu of the "…" button` | Opens it when closed, walks `A > B`, clicks the item, waits until the menus are gone |
| `Then the menu of the "…" button should [not] list "…"` | An item (`A > B` in a sub-menu) |
| `Then "…" should [not] be disabled\|checked in the menu of the "…" button` | `aria-disabled`, `aria-checked` (checkbox and radio items) |
| `When I close the menu of the "…" button` | Escape until every menu is gone |
| `When I open the command palette [with the "…" button\|with the keys "…"]` | Control+K by default; waits until its search field has the focus |
| `When I search for "…" in the command palette` | Types in its search field |
| `Then the command palette should [not] list "…" [under "…"]` | A command, in a group |
| `Then the command palette should say "…"` | A text, as "No results found." |
| `Then "…" should [not] be disabled in the command palette` | `aria-disabled` of a command |
| `When I run "…" from the command palette` | Clicks the command, waits until the palette is gone |
| `Then the command palette should [not] be on screen` | Open and still, or gone |

### `shadcn-ui-lists.steps.js` (6)

| Step | What it does |
| --- | --- |
| `When I pick "…" in the "…" picker` | Opens it, clicks the option, waits until it shows it |
| `Then the "…" picker\|combobox should show "…"` | Its value, or its placeholder |
| `Then the "…" picker should [not] offer "…"` | Opens it, reads its options (a disabled one is not offered), closes it |
| `When I search "…" in the "…" combobox [and pick "…"]` | Opens it, types, and picks a suggestion |
| `Then the "…" combobox should [not] suggest "…"` | A suggestion of the open combobox |
| `Then the "…" combobox should say "…"` | A text of the open combobox, as its empty message |

### `shadcn-ui-disclosure.steps.js` (6)

| Step | What it does |
| --- | --- |
| `When I show the "…" tab` | Clicks it, waits until it is selected and its panel shown; a disabled tab is refused |
| `Then the "…" tab should [not] be the open tab\|available` | `aria-selected`; not `disabled` |
| `Then the "…" tab panel should [not] say "…"` | The panel it controls |
| `When I open\|close the "…" accordion item` | Clicks its button, waits for its region, or for it to be gone |
| `Then the "…" accordion item should be open\|closed` | `aria-expanded` |
| `Then the "…" accordion item should [not] say "…"` | Its region |

### `shadcn-ui-choices.steps.js` (7)

| Step | What it does |
| --- | --- |
| `When I tick\|untick the "…" checkbox` | Clicks it when needed, waits for `aria-checked` |
| `Then the "…" checkbox should [not] be ticked` | `aria-checked` |
| `When I set the "…" switch to on\|off` | Clicks it when needed, waits for `aria-checked` |
| `Then the "…" switch should be set to on\|off` | `aria-checked` |
| `Then the "…" checkbox\|switch should [not] be disabled` | `disabled` |
| `When I pick "…" in the "…" radio group` | Clicks the radio, waits until it is checked |
| `Then "…" should [not] be picked in the "…" radio group` | `aria-checked` of the radio |

### `shadcn-ui-forms.steps.js` (4)

| Step | What it does |
| --- | --- |
| `Then the "…" field should [not] be flagged as invalid` | `aria-invalid`, or `data-invalid` of its field group |
| `Then the "…" field should report "…"` / `should report no error` | The `role="alert"` text of its field group, or its `aria-errormessage` |
| `Then the "…" field should have the hint "…"` | A text it names with `aria-describedby` |
| `Then the "…" form should show <n>\|no errors` | Counts the errors shown in the form |

### `shadcn-ui-toasts.steps.js` (6)

| Step | What it does |
| --- | --- |
| `Then the toast "…" should [not] be on screen` | A toast of that title, shown and still, or gone |
| `Then the "…" toast should [not] say "…"` | Its description, or any text of it |
| `Then the "…" toast should [not] be marked as a\|an error\|success\|warning\|info` | `data-type` |
| `When I press "…" in the "…" toast` | Its action button; waits until it is gone |
| `Then the "…" toast should go away by itself` | Its time runs out |
| `When I wait for the animations to finish` | No animation running in the page |

`tests/step-definitions/shadcn-ui-helpers.js` holds the plumbing a project can require for its own steps: finding a
component the way a person reads it, and waiting for it (`waitShown`, `waitGone`, `waitStill`, `byLabel`, `field`).

## Phrases shared with other packs

None. The pack's phrases are its own: it loads beside every published pack, the Bootstrap, UIkit, Material UI and
Headless UI packs among them, with no step text that two definitions match. The component packs of those libraries
share one vocabulary among themselves ("the … dialog should be shown", "the … select list"); this pack says "modal",
"sheet", "picker", "the menu of the … button", "on screen", "report", "ticked" and "set to on", so a project can load it beside one of them
(an app that mixes libraries, or a site moving from one to the other).

## Findings

Read while the steps were written, left as they are and not filed:

1. **The CLI's `combobox` is not on Radix.** `npx shadcn add combobox` on a Radix project adds a combobox built on
   another primitives library (`@base-ui/react`). The demo uses the pattern the docs give for Radix instead: a
   popover with a command list.
2. **The command palette's title sits outside its modal.** `CommandDialog` renders its screen-reader title and
   description outside the modal's content, so a heading "Command Palette" is in the page even while it is closed.
   The modal is still named by it.
3. **A field's error is not tied to its control.** `FieldError` is a `role="alert"` text in the field group, with no
   `aria-describedby` or `aria-errormessage` from the control: the steps read it from the field group.
4. **A menu item's name includes its shortcut** ("Profile⇧⌘P"): the steps match an item by its text without it.
5. **A closed accordion item has no `aria-controls`** (Radix sets it only while open, as its own tests say): its
   content is found from the region its button labels.

## Radix's own tests and this pack

Radix's repository (`radix-ui/primitives`, MIT) asserts each primitive's ARIA in its own tests (`dialog.test.tsx`,
`dropdown-menu.test.tsx`, `select.test.tsx`, `tabs.test.tsx`, `accordion.test.tsx`, `tooltip.test.tsx` and the rest):
`aria-controls` only while open, a tooltip in the trigger's `aria-describedby`, a dialog labelled by its title and
described by its description. They were read for the states the steps wait on. The component set's own repository has
no browser tests of its components. Nothing of either is in this repository.

## Testing this package

```bash
npm ci
npx playwright install chromium
bash .github/scripts/build-demo.sh && bash .github/scripts/serve-demo.sh 8542 &   # then:
npx cucumber-js                     # the suite
npm run test:must-fail              # the assertions that must fail
npm run test:examples               # every example and feature step resolves to one definition
npm run test:paths                  # a feature named on the command line runs alone
```

CI does the same on Node.js 24 and 26: the suite twice, then the assertions that must fail, each failing at its last
step with the message it announces and a hint.

## The demo

`demo-src/` is the demo: a Vite React app made with the component set's own CLI, `npx shadcn@4.24.1 init -t vite -b
radix -p nova`, then `npx shadcn@4.24.1 add` of each component (dialog, alert-dialog, sheet, dropdown-menu, select,
command, popover, tabs, accordion, tooltip, sonner, checkbox, switch, radio-group, field, label, input, textarea,
card). The files under `src/components/ui/` are the CLI's, unchanged; their code is the component set's, under the
[MIT licence](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md). One page is ours: `src/App.tsx` (and the
providers in `src/main.tsx`), written from the examples of the docs; the form uses react-hook-form and zod. The package
ships `demo-src/`, so the Workspace's shadcn/ui plugin makes the same demo from this pack's release. No font or style
comes from a CDN.

## How the steps were written

Every component a step touches was opened in a real browser first, and its roles, names, ARIA and `data-state` were
read while it opened, moved and closed: where the focus goes, what a modal does to the rest of the page, when
`aria-controls` is there, what a closed overlay leaves behind, how the form marks its errors. The steps were written
from that, and are proven on the demo, in English, with Chromium.

## Sponsor

Webship-js, its step packs, Webship Workspace and its plugins are free and open source. If they help your team, please [sponsor Webship](https://webship.co/sponsor). Sponsorship keeps them working with every new release of the platforms they test.

## License

MIT

## Logo

The logo is Simple Icons' shadcn/ui icon (`icons/shadcnui.svg` of simple-icons 16.37.0, CC0-1.0), in the colour the
set lists for the brand (`#000000`); its path is unmodified. It names the component set the pack tests. The name and
its mark are their owner's. It is not covered by this package's licence.
