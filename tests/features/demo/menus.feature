@menus
Feature: Menus and the command palette
  A menu is named by the button that opens it; its items are chosen by their text, "A > B" through a sub-menu. The
  command palette is a modal with a search field and commands in groups.

  @critical
  Scenario: An item of a menu, and one of its sub-menu
    Given I go to "/"
    When I open the menu of the "My account" button
    Then the menu of the "My account" button should list "Billing"
    And the menu of the "My account" button should not list "Team"
    And "API" should be disabled in the menu of the "My account" button
    And "Billing" should not be disabled in the menu of the "My account" button
    When I choose "Profile" in the menu of the "My account" button
    Then no menu should be on screen
    And I should see "Last menu choice: Profile"
    When I choose "Invite users > Email" in the menu of the "My account" button
    Then I should see "Last menu choice: Email"
    And the menu of the "My account" button should list "Invite users > Message"
    When I close the menu of the "My account" button
    Then no menu should be on screen

  Scenario: The checkbox and radio items of a menu
    Given I go to "/"
    Then "Status Bar" should be checked in the menu of the "View options" button
    And "Activity Bar" should not be checked in the menu of the "View options" button
    And "Bottom" should be checked in the menu of the "View options" button
    When I choose "Activity Bar" in the menu of the "View options" button
    Then "Activity Bar" should be checked in the menu of the "View options" button
    When I choose "Top" in the menu of the "View options" button
    Then "Top" should be checked in the menu of the "View options" button
    And "Bottom" should not be checked in the menu of the "View options" button
    And I should see "Panel position: top"

  @critical
  Scenario: The command palette, opened with its keys, searched and run
    Given I go to "/"
    When I open the command palette
    Then the command palette should be on screen
    And the command palette should list "Calendar"
    And the command palette should list "Billing" under "Settings"
    And the command palette should not list "Calendar" under "Settings"
    And "Calculator" should be disabled in the command palette
    And "Calendar" should not be disabled in the command palette
    When I search for "bil" in the command palette
    Then the command palette should list "Billing"
    And the command palette should not list "Calendar"
    When I run "Billing" from the command palette
    Then the command palette should not be on screen
    And I should see "Last command: Billing"

  Scenario: The command palette with its button, nothing found, closed with Escape
    Given I go to "/"
    When I open the command palette with the "Open command menu" button
    And I search for "zzz" in the command palette
    Then the command palette should say "No results found."
    When I press Escape in the "Command Palette" modal
    Then the command palette should not be on screen
