@ui
Feature: Chat interface
  As a ShopEasy customer
  I want to chat with the support assistant
  So that I get answers without waiting for an agent

  Background:
    Given I open the ShopEasy chat page

  Scenario: Greeting is shown when the chat opens
    Then the assistant greeting is displayed

  Scenario: Send button is disabled for an empty message
    When I type "   " in the chat box
    Then the send button is disabled

  Scenario: Customer asks about returns and gets an accurate answer
    When I ask "How many days do I have to return an item?"
    Then my message is shown in the chat
    And the reply contains the facts for "returns"

  Scenario: Conversation keeps every message in order
    When I ask "What payment methods do you accept?"
    And I ask "How long does delivery take?"
    Then the chat shows 2 customer messages and 3 assistant messages
    And the reply contains the facts for "shipping"
