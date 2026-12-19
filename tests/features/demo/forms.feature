@forms
Feature: Form validation messages
  A form checks its fields when it is sent: each invalid field is marked and shows its error, and the errors go as the
  fields are put right. Nothing is sent anywhere: the form shows a toast.

  @critical
  Scenario: An empty form sent, its errors read, then put right and sent
    Given I go to "/"
    Then the "Username" field should have the hint "This is your public display name."
    And the "Username" field should not be flagged as invalid
    When I press "Create account"
    Then the "Create account" form should show 4 errors
    And the "Username" field should be flagged as invalid
    And the "Username" field should report "Username must be at least 2 characters."
    And the "Email" field should report "Enter a valid email address."
    And the "Role" field should report "Choose a role."
    And the "Accept terms and conditions" field should report "You must accept the terms."
    And the "Bio" field should not be flagged as invalid
    When I fill in "Username" with "tester"
    Then the "Username" field should report no error
    And the "Username" field should not be flagged as invalid
    When I fill in "Email" with "not-an-email"
    Then the "Email" field should report "Enter a valid email address."
    When I fill in "Email" with "tester@example.com"
    And I pick "Tester" in the "Role" picker
    And I tick the "Accept terms and conditions" checkbox
    Then the "Create account" form should show no errors
    When I press "Create account"
    Then the toast "Account created" should be on screen
    And the "Account created" toast should say "Welcome, tester."
