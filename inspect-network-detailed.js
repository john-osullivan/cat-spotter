const { chromium } = require('playwright');

async function inspectNetworkActivity() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  const apiCalls = [];

  // Capture all responses
  page.on('response', async response => {
    const url = response.url();

    // Filter for the pets API
    if (url.includes('pets.mcgilldevtech.com') || url.includes('api')) {
      const contentType = response.headers()['content-type'] || '';

      let body = null;
      if (contentType.includes('application/json')) {
        try {
          body = await response.json();
        } catch (e) {
          try {
            body = await response.text();
          } catch (e2) {
            // Can't read body
          }
        }
      }

      apiCalls.push({
        url: url,
        method: response.request().method(),
        status: response.status(),
        contentType: contentType,
        requestHeaders: response.request().headers(),
        body: body
      });
    }
  });

  console.log('Navigating to https://nycacc.app/#/browse ...');
  await page.goto('https://nycacc.app/#/browse', { waitUntil: 'networkidle' });

  console.log('Waiting for initial load...');
  await page.waitForTimeout(3000);

  // Try to scroll to trigger lazy loading
  console.log('Scrolling page to trigger more requests...');
  await page.evaluate(() => {
    window.scrollBy(0, 1000);
  });
  await page.waitForTimeout(2000);

  await page.evaluate(() => {
    window.scrollBy(0, 1000);
  });
  await page.waitForTimeout(2000);

  console.log('\n=== PETS API CALLS ===\n');

  apiCalls.forEach((call, index) => {
    console.log(`\n[${index + 1}] ${call.method} ${call.url}`);
    console.log(`Status: ${call.status}`);
    console.log(`Content-Type: ${call.contentType}`);

    // Show authorization header if present
    if (call.requestHeaders['authorization']) {
      console.log(`Authorization: ${call.requestHeaders['authorization'].substring(0, 50)}...`);
    }

    if (call.body) {
      const bodyStr = typeof call.body === 'string' ? call.body : JSON.stringify(call.body, null, 2);
      if (bodyStr.length > 1000) {
        console.log('Response preview (first 1000 chars):');
        console.log(bodyStr.substring(0, 1000) + '...');
      } else {
        console.log('Response:');
        console.log(bodyStr);
      }
    }
  });

  // Take a screenshot to see what the page looks like
  await page.screenshot({ path: 'screenshot.png', fullPage: true });
  console.log('\nScreenshot saved to screenshot.png');

  await browser.close();
}

inspectNetworkActivity().catch(console.error);
