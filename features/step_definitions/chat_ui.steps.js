const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { ChatPage } = require('../../pages/ChatPage');

Given('I open the ShopEasy chat page', async function () {
  this.chat = new ChatPage(this.page);
  await this.chat.open(this.baseUrl);
});

Then('the assistant greeting is displayed', async function () {
  await expect(this.chat.botMessages.first()).toContainText('Ask me about orders');
});

When('I type {string} in the chat box', async function (text) {
  await this.chat.typeMessage(text);
});

Then('the send button is disabled', async function () {
  await expect(this.chat.sendButton).toBeDisabled();
});

When('I ask {string}', async function (question) {
  this.lastQuestion = question;
  this.reply = await this.chat.ask(question);
});

Then('my message is shown in the chat', async function () {
  await expect(this.chat.userMessages.last()).toHaveText(this.lastQuestion);
});

Then(
  'the chat shows {int} customer messages and {int} assistant messages',
  async function (userCount, botCount) {
    await expect(this.chat.userMessages).toHaveCount(userCount);
    await expect(this.chat.botMessages).toHaveCount(botCount);
  }
);
