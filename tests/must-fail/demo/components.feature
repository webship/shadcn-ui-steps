# Each scenario fails at its last step by design. They change nothing outside the browser of the scenario.
@must-fail
Feature: The components of the demo, asserted wrong
  Each scenario asserts something about a component of the demo that is not true, at its last step.

  Scenario: A modal that is not open
    Fails with: Expected the "Edit profile" modal to be open, but it is not in the page
    Given I go to "/"
    Then the "Edit profile" modal should be on screen

  Scenario: A modal that stays open
    Fails with: Expected the "Edit profile" modal to be closed, but it is shown
    Given I go to "/"
    When I open the "Edit profile" modal
    Then the "Edit profile" modal should not be on screen

  Scenario: A button the page does not have
    Fails with: Expected a button named "Edit account" to open the "Edit profile" modal, but the page has none.
    Given I go to "/"
    When I open the "Edit profile" modal with the "Edit account" button

  Scenario: A text the modal does not say
    Fails with: Expected the "Edit profile" modal to say "Delete everything now", but it does not.
    Given I go to "/"
    When I open the "Edit profile" modal
    Then the "Edit profile" modal should say "Delete everything now"

  Scenario: A button the modal does not have
    Fails with: Expected the "Edit profile" modal to have a button named "Maybe later", but it has none.
    Given I go to "/"
    When I open the "Edit profile" modal
    And I press the "Maybe later" button in the "Edit profile" modal

  Scenario: A modal that does not ask for a confirmation
    Fails with: Expected the "Edit profile" modal to ask for a confirmation, but its role is "dialog".
    Given I go to "/"
    When I open the "Edit profile" modal
    Then the "Edit profile" modal should ask for a confirmation

  Scenario: The focus that is not back on the button
    Fails with: Expected the focus to be back on the "Delete account" button, but it is on
    Given I go to "/"
    When I open the "Edit profile" modal
    And I press Escape in the "Edit profile" modal
    Then the focus should be back on the "Delete account" button

  Scenario: A popover that is not open
    Fails with: Expected the popover of the "Dimensions" button to be open, but it is not in the page
    Given I go to "/"
    Then the popover of the "Dimensions" button should be on screen

  Scenario: A tooltip that reads otherwise
    Fails with: Expected the tooltip of the "Add to library" button to read "Remove from library", but it reads "Saves the item to your library".
    Given I go to "/"
    When I show the tooltip of the "Add to library" button
    Then the tooltip of the "Add to library" button should read "Remove from library"

  Scenario: An item the menu does not have
    Fails with: Expected the menu of the "My account" button to have an item "Preferences", but it has none.
    Given I go to "/"
    When I choose "Preferences" in the menu of the "My account" button

  Scenario: A disabled item chosen
    Fails with: Expected "API" to be a choice in the menu of the "My account" button, but it is disabled.
    Given I go to "/"
    When I choose "API" in the menu of the "My account" button

  Scenario: A checkbox item that is not checked
    Fails with: Expected "Activity Bar" to be checked in the menu of the "View options" button, but it is not.
    Given I go to "/"
    Then "Activity Bar" should be checked in the menu of the "View options" button

  Scenario: A command the palette does not list
    Fails with: Expected the command palette to list "Calculator", but it does not.
    Given I go to "/"
    When I open the command palette
    And I search for "bil" in the command palette
    Then the command palette should list "Calculator"

  Scenario: A disabled command run
    Fails with: Expected "Calculator" to be a command to run, but it is disabled in the command palette.
    Given I go to "/"
    When I open the command palette
    And I run "Calculator" from the command palette

  Scenario: An option the picker does not offer
    Fails with: Expected the "Fruit" picker to offer "Mango", but it offers "Apple", "Banana", "Blueberry", "Grapes", "Pineapple".
    Given I go to "/"
    When I pick "Mango" in the "Fruit" picker

  Scenario: A disabled option of the picker
    Fails with: Expected the "Fruit" picker to offer "Grapes", but it does not (it is there, disabled).
    Given I go to "/"
    Then the "Fruit" picker should offer "Grapes"

  Scenario: A picker that shows something else
    Fails with: Expected the "Fruit" picker to show "Apple", but it shows "Banana".
    Given I go to "/"
    When I pick "Banana" in the "Fruit" picker
    Then the "Fruit" picker should show "Apple"

  Scenario: A suggestion the combobox does not make
    Fails with: Expected the "City" combobox to suggest "Paris" for "lon", but it suggests "London", "Lisbon".
    Given I go to "/"
    When I search "lon" in the "City" combobox and pick "Paris"

  Scenario: A tab that is not selected
    Fails with: Expected the "Password" tab to be the open tab, but it is not.
    Given I go to "/"
    Then the "Password" tab should be the open tab

  Scenario: A disabled tab shown
    Fails with: Expected the "Team" tab to be one to show, but it is disabled.
    Given I go to "/"
    When I show the "Team" tab

  Scenario: An accordion item that is closed
    Fails with: Expected the "Is it styled?" accordion item to be open, but it is closed.
    Given I go to "/"
    Then the "Is it styled?" accordion item should be open

  Scenario: A checkbox that is ticked
    Fails with: Expected the "Send me the newsletter" checkbox not to be ticked, but it is.
    Given I go to "/"
    Then the "Send me the newsletter" checkbox should not be ticked

  Scenario: A disabled checkbox ticked
    Fails with: Expected the "Locked option" checkbox to be one to tick, but it is disabled.
    Given I go to "/"
    When I tick the "Locked option" checkbox

  Scenario: A switch that is off
    Fails with: Expected the "Airplane Mode" switch to be set to on, but it is off.
    Given I go to "/"
    Then the "Airplane Mode" switch should be set to on

  Scenario: A radio that is not picked
    Fails with: Expected "Compact" to be picked in the "Density" radio group, but it is not.
    Given I go to "/"
    Then "Compact" should be picked in the "Density" radio group

  Scenario: A field with another error
    Fails with: Expected the "Username" field to report "Username is taken.", but it reports "Username must be at least 2 characters.".
    Given I go to "/"
    When I press "Create account"
    Then the "Username" field should report "Username is taken."

  Scenario: A form with fewer errors
    Fails with: Expected the "Create account" form to show 2 error(s), but it shows 4.
    Given I go to "/"
    When I press "Create account"
    Then the "Create account" form should show 2 errors

  Scenario: A field that is not invalid
    Fails with: Expected the "Bio" field to be flagged as invalid, but it is not.
    Given I go to "/"
    When I press "Create account"
    Then the "Bio" field should be flagged as invalid

  Scenario: A toast that is not shown
    Fails with: Expected the toast "Event has been created" to be shown, but it is not in the page
    Given I go to "/"
    Then the toast "Event has been created" should be on screen

  Scenario: A toast of another type
    Fails with: Expected the "Event has been created" toast to be marked as an error, but its type is
    Given I go to "/"
    When I press "Show toast"
    Then the "Event has been created" toast should be marked as an error
