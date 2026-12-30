class ChatPage {
  constructor(page) {
    this.page = page;
    this.input = page.getByTestId('chat-input');
    this.sendButton = page.getByTestId('send-button');
    this.botMessages = page.getByTestId('bot-message');
    this.userMessages = page.getByTestId('user-message');
    this.errorMessages = page.getByTestId('error-message');
    this.typingIndicator = page.getByTestId('typing-indicator');
  }

  async open(baseUrl) {
    await this.page.goto(baseUrl);
  }

  async typeMessage(text) {
    await this.input.fill(text);
  }

  // Sends a message and waits for the assistant's reply to appear.
  async ask(text) {
    const before = await this.botMessages.count();
    await this.typeMessage(text);
    await this.sendButton.click();
    await this.botMessages.nth(before).waitFor();
    return this.lastBotMessage();
  }

  async lastBotMessage() {
    return (await this.botMessages.last().textContent()).trim();
  }
}

module.exports = { ChatPage };
