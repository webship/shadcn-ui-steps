@disclosure
Feature: Tabs and accordion items
  A tab is selected by its name and shows its own panel; an accordion item opens and closes by its button, one at a
  time in a single accordion.

  @critical
  Scenario: Tabs selected one after the other
    Given I go to "/"
    Then the "Account" tab should be the open tab
    And the "Password" tab should not be the open tab
    And the "Team" tab should not be available
    And the "Account" tab panel should say "Make changes to your account here."
    When I show the "Password" tab
    Then the "Password" tab should be the open tab
    And the "Account" tab should not be the open tab
    And the "Password" tab panel should say "Change your password here."
    And the "Password" tab panel should not say "Display name"
    When I show the "Account" tab
    Then the "Account" tab panel should not say "Current password"

  Scenario: Accordion items opened and closed
    Given I go to "/"
    Then the "Is it accessible?" accordion item should be closed
    When I open the "Is it accessible?" accordion item
    Then the "Is it accessible?" accordion item should be open
    And the "Is it accessible?" accordion item should say "It adheres to the WAI-ARIA design pattern."
    And the "Is it accessible?" accordion item should not say "animated"
    When I open the "Is it styled?" accordion item
    Then the "Is it accessible?" accordion item should be closed
    And the "Is it styled?" accordion item should say "default styles"
    When I close the "Is it styled?" accordion item
    Then the "Is it styled?" accordion item should be closed
