@lists
Feature: Pickers and comboboxes
  A picker (a select box) and a combobox (a search in a popover) are named by their label; what they show is the choice
  made, or their placeholder.

  @critical
  Scenario: An option picked in a picker
    Given I go to "/"
    Then the "Fruit" picker should show "Select a fruit"
    And the "Fruit" picker should offer "Blueberry"
    And the "Fruit" picker should not offer "Grapes"
    And the "Fruit" picker should not offer "Mango"
    When I pick "Banana" in the "Fruit" picker
    Then the "Fruit" picker should show "Banana"
    When I pick "Pineapple" in the "Fruit" picker
    Then the "Fruit" picker should show "Pineapple"

  @critical
  Scenario: A suggestion of a combobox, searched and picked
    Given I go to "/"
    Then the "City" combobox should show "Select a city..."
    When I search "lon" in the "City" combobox
    Then the "City" combobox should suggest "London"
    And the "City" combobox should not suggest "Tokyo"
    When I search "lon" in the "City" combobox and pick "London"
    Then the "City" combobox should show "London"
    And no popover should be on screen

  Scenario: A combobox that finds nothing
    Given I go to "/"
    When I search "zzz" in the "City" combobox
    Then the "City" combobox should say "No city found."
    And the "City" combobox should not suggest "London"
    When I press the key "Escape"
    Then no popover should be on screen
    And the "City" combobox should show "Select a city..."
