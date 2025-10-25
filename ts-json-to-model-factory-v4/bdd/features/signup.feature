Feature: Signup form (Playwright-BDD)

  Scenario: User signs up with factory data (Playwright-BDD)
    Given I open a simple signup page
    When I fill the form using a generated user
    And I submit the form
    Then I see the generated email and password in the output
