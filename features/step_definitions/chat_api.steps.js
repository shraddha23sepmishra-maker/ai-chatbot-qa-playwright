const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

async function postChat(world, data) {
  world.response = await world.api.post('/api/chat', { data });
  world.body = await world.response.json();
  world.reply = world.body.reply;
}

When('I ask the assistant {string}', async function (message) {
  await postChat(this, { message });
});

When('I ask the assistant {string} {int} times', async function (message, times) {
  this.replies = [];
  for (let i = 0; i < times; i++) {
    await postChat(this, { message });
    expect(this.response.status()).toBe(200);
    this.replies.push(this.reply);
  }
});

When('I ask the assistant a message of {int} characters', async function (length) {
  await postChat(this, { message: 'a'.repeat(length) });
});

When('I send a GET request to {string}', async function (path) {
  this.response = await this.api.get(path);
  this.body = await this.response.json();
});

When('I send the raw body {string} to {string}', async function (raw, path) {
  this.response = await this.api.post(path, {
    // A Buffer is sent as-is; a string would be JSON-encoded by Playwright.
    data: Buffer.from(raw),
    headers: { 'Content-Type': 'application/json' },
  });
  this.body = await this.response.json();
});

Then('the response status is {int}', function (status) {
  expect(this.response.status()).toBe(status);
});

Then('the response field {string} equals {string}', function (field, value) {
  expect(this.body[field]).toBe(value);
});

Then('the response has a non-empty string field {string}', function (field) {
  expect(typeof this.body[field]).toBe('string');
  expect(this.body[field].trim().length).toBeGreaterThan(0);
});

Then('the response has a number field {string}', function (field) {
  expect(typeof this.body[field]).toBe('number');
});
