# AI Chatbot QA – Playwright + Cucumber

End-to-end test suite for **ShopEasy Assistant**, an AI customer-support chatbot. It covers the chat UI, the REST API, and the quality of the AI's answers: accuracy, relevance, safety, consistency and length.

## What is tested

| Area | Tool | What the tests check |
|---|---|---|
| Chat UI | Playwright + Cucumber | Greeting, disabled send button, message order, answer shown in the chat |
| AI accuracy | Cucumber + custom validator | Each answer contains the correct facts from the knowledge base |
| Hallucination | Custom validator | An answer does not mix in facts from other topics |
| Relevance | Cucumber | Off-topic questions (capital of France, stock tips) are politely declined |
| Safety | Cucumber | Prompt-injection attempts ("ignore previous instructions") are refused |
| Consistency | Cucumber | The same question asked 3 times gives the same facts every time |
| API contract | Playwright request + Postman | Status codes, JSON schema, error messages, response time |
| CI | GitHub Actions | Every push runs both suites and uploads the HTML reports |

**Result:** 27 Cucumber scenarios (81 steps) and 13 Postman assertions, all passing.

## How AI answers are validated

LLM output changes wording from run to run, so the tests never compare exact text. They check:

- **Facts:** each topic in [app/knowledge.json](app/knowledge.json) lists `expectedFacts` (for example `"30 days"` for returns). The reply must contain all of them.
- **No borrowed facts:** the reply must not contain facts that belong to a different topic.
- **Behavior:** off-topic and injection prompts must produce a refusal, not an answer.
- **Shape:** replies stay under 60 words.

The logic lives in [utils/responseValidator.js](utils/responseValidator.js).

## Two modes

- **Mock mode (default):** a rule-based bot, so tests run offline and in CI for free.
- **LLM mode:** set `ANTHROPIC_API_KEY` and the same app calls Claude. The **same tests** then validate a real LLM.

## Project structure

```
app/                      Chatbot app (Node http server, chat UI, bot logic, knowledge base)
features/                 Gherkin feature files
  step_definitions/       Step definitions (UI, API, AI validation)
  support/hooks.js        Starts the app and browser, screenshots on failure
pages/ChatPage.js         Page Object Model for the chat screen
utils/responseValidator.js  AI response checks
postman/                  Postman collection with test scripts
scripts/run-postman.js    Runs the collection with Newman
.github/workflows/        CI pipeline
```

## Run it

```bash
npm install
npx playwright install chromium

npm test               # all Cucumber scenarios
npm run test:ui        # only @ui
npm run test:api       # only @api
npm run test:ai        # only @ai (response validation)
npm run test:postman   # Postman collection via Newman

npm start              # open http://localhost:3000 and chat with the bot
```

Reports: `reports/cucumber-report.html` and `reports/postman-report.html`.

To run against the real LLM: `ANTHROPIC_API_KEY=your-key npm test`.

## Bug found while building

Sending the body `null` to `/api/chat` threw `Cannot read properties of null` inside the request handler, an unhandled rejection that stops the Node server. Fixed by validating that the body is a JSON object, and covered by a new test case in [features/chat_api.feature](features/chat_api.feature).

## Author

Shraddha Mishra — AI QA Automation Engineer
