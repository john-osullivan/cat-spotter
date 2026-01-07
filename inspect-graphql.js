const { chromium } = require('playwright');
const fs = require('fs');

async function inspectGraphQL() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const graphqlCalls = [];

  // Intercept requests to capture GraphQL queries
  page.on('request', request => {
    if (request.url().includes('graphql')) {
      graphqlCalls.push({
        url: request.url(),
        method: request.method(),
        headers: request.headers(),
        postData: request.postData()
      });
    }
  });

  // Capture responses
  page.on('response', async response => {
    if (response.url().includes('graphql')) {
      try {
        const body = await response.json();
        const matchingCall = graphqlCalls.find(c => c.url === response.url() && !c.response);
        if (matchingCall) {
          matchingCall.response = body;
          matchingCall.status = response.status();
        }
      } catch (e) {
        console.error('Error parsing GraphQL response:', e.message);
      }
    }
  });

  console.log('Loading page...');
  await page.goto('https://nycacc.app/#/browse', { waitUntil: 'networkidle' });
  await page.waitForTimeout(5000);

  console.log('\n=== GRAPHQL REQUESTS ===\n');

  graphqlCalls.forEach((call, index) => {
    console.log(`\n[${index + 1}] ${call.method} ${call.url}`);
    console.log('Status:', call.status);

    if (call.postData) {
      console.log('\nRequest Body:');
      try {
        const parsed = JSON.parse(call.postData);
        console.log(JSON.stringify(parsed, null, 2));
      } catch (e) {
        console.log(call.postData);
      }
    }

    if (call.headers.authorization) {
      console.log('\nAuthorization:', call.headers.authorization);
    }

    if (call.response) {
      console.log('\nResponse (preview):');
      const responseStr = JSON.stringify(call.response, null, 2);
      if (responseStr.length > 2000) {
        console.log(responseStr.substring(0, 2000) + '...\n(response truncated)');
      } else {
        console.log(responseStr);
      }

      // Save full response to file
      fs.writeFileSync(
        `graphql-response-${index + 1}.json`,
        JSON.stringify(call.response, null, 2)
      );
      console.log(`\nFull response saved to graphql-response-${index + 1}.json`);
    }
  });

  await browser.close();
}

inspectGraphQL().catch(console.error);
