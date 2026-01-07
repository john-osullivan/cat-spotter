const { chromium } = require('playwright');

async function inspectNetworkActivity() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const requests = [];
  const responses = [];

  // Capture all requests
  page.on('request', request => {
    requests.push({
      url: request.url(),
      method: request.method(),
      headers: request.headers(),
      postData: request.postData()
    });
  });

  // Capture all responses
  page.on('response', async response => {
    const contentType = response.headers()['content-type'] || '';
    let body = null;

    // Only capture JSON responses to reduce noise
    if (contentType.includes('application/json')) {
      try {
        body = await response.json();
      } catch (e) {
        // Not valid JSON
      }
    }

    responses.push({
      url: response.url(),
      status: response.status(),
      contentType: contentType,
      body: body
    });
  });

  console.log('Navigating to https://nycacc.app/#/browse ...');
  await page.goto('https://nycacc.app/#/browse', { waitUntil: 'networkidle' });

  // Wait a bit more for any lazy-loaded content
  console.log('Waiting for content to load...');
  await page.waitForTimeout(5000);

  console.log('\n=== API REQUESTS FOUND ===\n');

  // Filter for API calls (typically these will be fetching the pet data)
  const apiRequests = responses.filter(r =>
    r.contentType.includes('application/json') &&
    r.body !== null
  );

  apiRequests.forEach((response, index) => {
    console.log(`\n[${index + 1}] ${response.url}`);
    console.log(`Status: ${response.status}`);
    console.log(`Content-Type: ${response.contentType}`);

    if (response.body) {
      // Show a preview of the response
      const bodyStr = JSON.stringify(response.body, null, 2);
      if (bodyStr.length > 500) {
        console.log('Response preview (first 500 chars):');
        console.log(bodyStr.substring(0, 500) + '...');
      } else {
        console.log('Response:');
        console.log(bodyStr);
      }
    }
  });

  await browser.close();
}

inspectNetworkActivity().catch(console.error);
