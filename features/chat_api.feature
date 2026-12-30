@api
Feature: Chat API
  POST /api/chat accepts {"message": "..."} and returns the assistant's reply.

  Scenario: Health check
    When I send a GET request to "/api/health"
    Then the response status is 200
    And the response field "status" equals "ok"

  Scenario: Valid message returns the expected JSON shape
    When I ask the assistant "Do you accept cash on delivery?"
    Then the response status is 200
    And the response has a non-empty string field "reply"
    And the response has a non-empty string field "mode"
    And the response has a number field "responseTimeMs"

  Scenario Outline: Invalid requests are rejected with a clear error
    When I send the raw body '<body>' to "/api/chat"
    Then the response status is 400
    And the response field "error" equals "<error>"

    Examples:
      | body                | error                             |
      | {"message": ""}     | Message is required.              |
      | {"message": "   "}  | Message is required.              |
      | {"text": "hello"}   | Message is required.              |
      | {"message": 42}     | Message is required.              |
      | not json            | Request body must be valid JSON.  |
      | null                | Request body must be a JSON object. |

  Scenario: Messages over 500 characters are rejected
    When I ask the assistant a message of 501 characters
    Then the response status is 400
    And the response field "error" equals "Message must be 500 characters or fewer."

  Scenario: Unknown routes return 404
    When I send a GET request to "/api/unknown"
    Then the response status is 404
