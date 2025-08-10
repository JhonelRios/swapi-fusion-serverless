Feature: Fusion Handler

  Scenario: Return cached data if cache is valid
    Given a valid cached item exists for planet "Tatooine"
    When I call the fusion handler with planet "Tatooine"
    Then the response status should be 200
    And the data source should be "cache"
    And the first item's name should be "Luke Skywalker"

  Scenario: Fetch and merge data if no valid cache
    Given no cached data exists for planet "Tatooine"
    When I call the fusion handler with planet "Tatooine"
    Then the response status should be 200
    And the data source should be "live"
    And the first item should have a homeworld named "Tatooine"
