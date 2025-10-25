Feature: Signup form

  Scenario: User signs up with factory data
    Given I open a simple signup page
    When I fill the form with a generated user
    And I submit the form
    Then I should see the submitted email and password in the output
