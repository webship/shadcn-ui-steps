@overlays
Feature: Modals, sheets, popovers and tooltips
  A modal is named by its title, opened with its button, answered, and closed with its own button, Escape or a click
  outside. While it is open, the focus stays in it and the rest of the page is hidden; once it closes, the focus is
  back on the button that opened it.

  @critical
  Scenario: A modal opened with its button, read, and closed with Escape
    Given I go to "/"
    When I open the "Edit profile" modal
    Then the "Edit profile" modal should be on screen
    And the "Edit profile" modal should say "Make changes to your profile here."
    And the "Edit profile" modal should not ask for a confirmation
    And the focus should be inside the "Edit profile" modal
    When I press Escape in the "Edit profile" modal
    Then no modal should be on screen
    And the focus should be back on the "Edit profile" button

  Scenario: A modal answered with one of its buttons, then closed with its close button
    Given I go to "/"
    When I open the "Edit profile" modal
    And I press the "Save changes" button in the "Edit profile" modal
    Then the "Edit profile" modal should not be on screen
    And the toast "Profile saved" should be on screen
    When I open the "Edit profile" modal
    And I close the "Edit profile" modal
    Then no modal should be on screen

  Scenario: A modal that asks for a confirmation stays open on a click outside it
    Given I go to "/"
    When I open the "Are you absolutely sure?" modal with the "Delete account" button
    Then the "Are you absolutely sure?" modal should ask for a confirmation
    And the "Are you absolutely sure?" modal should say "This action cannot be undone."
    When I click outside the "Are you absolutely sure?" modal
    Then the "Are you absolutely sure?" modal should be on screen
    When I press the "Continue" button in the "Are you absolutely sure?" modal
    Then no modal should be on screen
    And the toast "Account deleted" should be on screen

  Scenario: A sheet at the side of the window, closed with a click outside it
    Given I go to "/"
    When I open the "Settings" sheet with the "Open settings" button
    Then the "Settings" sheet should say "Change the settings of your workspace here."
    And the focus should be inside the "Settings" sheet
    When I click outside the "Settings" sheet
    Then no sheet should be on screen
    When I open the "Settings" sheet with the "Open settings" button
    And I close the "Settings" sheet
    Then the "Settings" sheet should not be on screen

  Scenario: A popover opened with its button and closed with Escape
    Given I go to "/"
    When I open the popover of the "Dimensions" button
    Then the popover of the "Dimensions" button should be on screen
    And the popover of the "Dimensions" button should say "Set the dimensions for the layer."
    And the popover of the "Dimensions" button should not say "Depth"
    When I press the key "Escape"
    Then the popover of the "Dimensions" button should not be on screen
    And no popover should be on screen
    And the focus should be back on the "Dimensions" button

  Scenario: A tooltip shown while the pointer rests on its button
    Given I go to "/"
    When I show the tooltip of the "Add to library" button
    Then the tooltip of the "Add to library" button should read "Saves the item to your library"
    When I move the pointer away from the "Add to library" button
    Then no tooltip should be on screen

  # webship-js's own press does not wait for an animation: the next step reads the modal once they are done.
  Scenario: A modal opened by a press of webship-js's own
    Given I go to "/"
    When I press "Edit profile"
    And I wait for the animations to finish
    Then the "Edit profile" modal should be on screen
    When I press the "Cancel" button in the "Edit profile" modal
    Then no modal should be on screen
