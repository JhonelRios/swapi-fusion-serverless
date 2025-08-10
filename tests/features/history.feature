Feature: History Handler

  Scenario: Returns existing history items
    Given I have a valid JWT token
    And there are history items in the database
    When I call the history handler
    Then the response status should be 200
    And the response should contain 1 item
    And the response count should be 1
    And the nextStartKey should be null

  Scenario: Returns empty history when no items
    Given I have a valid JWT token
    And there are no history items in the database
    When I call the history handler
    Then the response status should be 200
    And the response should contain 0 items
    And the nextStartKey should be null
