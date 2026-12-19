@choices
Feature: Checkboxes, switches and radio groups
  Each is named by its label, and its state is what a screen reader reads (aria-checked).

  @critical
  Scenario: A checkbox, a switch and a radio group changed and read
    Given I go to "/"
    Then the "Send me the newsletter" checkbox should be ticked
    And the "Locked option" checkbox should be disabled
    And the "Send me the newsletter" checkbox should not be disabled
    When I untick the "Send me the newsletter" checkbox
    Then the "Send me the newsletter" checkbox should not be ticked
    When I tick the "Send me the newsletter" checkbox
    Then the "Send me the newsletter" checkbox should be ticked
    And the "Airplane Mode" switch should be set to off
    When I set the "Airplane Mode" switch to on
    Then the "Airplane Mode" switch should be set to on
    And "Comfortable" should be picked in the "Density" radio group
    When I pick "Compact" in the "Density" radio group
    Then "Compact" should be picked in the "Density" radio group
    And "Comfortable" should not be picked in the "Density" radio group
