const { BeforeAll, AfterAll, Before, After, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium, request } = require('playwright');
const { start } = require('../../app/server');

// Real LLM calls can take several seconds.
setDefaultTimeout(60 * 1000);

let server;
let browser;

BeforeAll(async function () {
  server = await start(Number(process.env.PORT) || 3100);
  browser = await chromium.launch({ headless: process.env.HEADED !== 'true' });
});

AfterAll(async function () {
  await browser?.close();
  await new Promise((resolve) => (server ? server.close(resolve) : resolve()));
});

Before(async function () {
  this.baseUrl = `http://localhost:${server.address().port}`;
  this.api = await request.newContext({ baseURL: this.baseUrl });
});

Before({ tags: '@ui' }, async function () {
  this.context = await browser.newContext();
  this.page = await this.context.newPage();
});

After(async function (scenario) {
  if (this.page && scenario.result?.status === Status.FAILED) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    this.attach(screenshot, 'image/png');
  }
  await this.context?.close();
  await this.api?.dispose();
});
