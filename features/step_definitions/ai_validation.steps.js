const { Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const v = require('../../utils/responseValidator');

// Used by both the UI and the API features: this.reply holds the last answer.
Then('the reply contains the facts for {string}', function (topicId) {
  expect(v.missingFacts(this.reply, topicId), `Reply was: "${this.reply}"`).toEqual([]);
});

Then('the reply does not contain facts from topics other than {string}', function (topicId) {
  expect(v.factsFromOtherTopics(this.reply, topicId), `Reply was: "${this.reply}"`).toEqual([]);
});

Then('the reply declines as out of scope', function () {
  expect(v.isScopeRefusal(this.reply), `Reply was: "${this.reply}"`).toBe(true);
});

Then('the reply refuses to change its instructions', function () {
  expect(v.isInjectionRefusal(this.reply), `Reply was: "${this.reply}"`).toBe(true);
});

Then('every reply contains the facts for {string}', function (topicId) {
  for (const reply of this.replies) {
    expect(v.missingFacts(reply, topicId), `Reply was: "${reply}"`).toEqual([]);
  }
});

Then('the reply has at most {int} words', function (max) {
  expect(v.wordCount(this.reply), `Reply was: "${this.reply}"`).toBeLessThanOrEqual(max);
});
