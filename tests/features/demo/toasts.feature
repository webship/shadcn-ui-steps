@toasts
Feature: Toasts
  A toast is named by its title; it can carry a description, a type and an action, and it goes away by itself.

  @critical
  Scenario: A toast with an action, answered
    Given I go to "/"
    When I press "Show toast"
    Then the toast "Event has been created" should be on screen
    And the "Event has been created" toast should say "Sunday, December 03, 2023 at 9:00 AM"
    And the "Event has been created" toast should not be marked as an error
    When I press "Undo" in the "Event has been created" toast
    Then the toast "Event has been created" should not be on screen
    And I should see "Undone: 1"

  Scenario: An error toast that goes away by itself
    Given I go to "/"
    When I press "Show error"
    Then the toast "The upload failed" should be on screen
    And the "The upload failed" toast should be marked as an error
    And the "The upload failed" toast should go away by itself
    And no toast should be on screen
