// Starts the chatbot, runs the Postman collection with Newman, then stops the server.
const newman = require('newman');
const { start } = require('../app/server');

start(0).then((server) => {
  const baseUrl = `http://localhost:${server.address().port}`;
  newman.run(
    {
      collection: require('../postman/ShopEasy-Chatbot.postman_collection.json'),
      envVar: [{ key: 'baseUrl', value: baseUrl }],
      reporters: ['cli', 'htmlextra'],
      reporter: { htmlextra: { export: 'reports/postman-report.html' } },
    },
    (err, summary) => {
      server.close();
      const failed = err || summary.run.failures.length > 0;
      process.exit(failed ? 1 : 0);
    }
  );
});
