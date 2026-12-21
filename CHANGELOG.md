# Changelog

## 2.0.1 (2026-12-21)

- Every wait follows the webship-js steps standard (#3): its ceiling comes from webship-js's `waitBudget`
  (`worldParameters.timeouts.step`) instead of times written in the code, the waits poll through webship-js's
  `eventually` and `pollPage` instead of loops with pauses, a click goes through `clickLocator` and a search field is
  filled with `fillLocator`. `WAIT` and `sleep` stay exported (deprecated). Every step phrase is unchanged.

## 2.0.0 (2026-12-19)

- First release: 58 steps for apps built with shadcn/ui on its Radix base: modals and sheets, menus (checkbox and
  radio items, sub-menus), pickers, comboboxes and the command palette, tabs, accordion items, popovers, tooltips,
  toasts, checkboxes, switches, radio groups and form errors.
