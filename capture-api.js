const { chromium } = require('playwright');
const fs = require('fs');

async function captureAPI() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  let tokenResponse = null;
  let graphqlResponse = null;
  let graphqlRequest = null;

  // Intercept the token request
  await page.route('**/token', async route => {
    const response = await route.fetch();
    const body = await response.json();
    tokenResponse = body;
    console.log('Token captured:', body);
    await route.fulfill({ response });
  });

  // Intercept the GraphQL request
  await page.route('**/graphql', async route => {
    const request = route.request();
    graphqlRequest = {
      method: request.method(),
      headers: request.headers(),
      postData: request.postDataJSON()
    };
    console.log('\nGraphQL Request captured:');
    console.log(JSON.stringify(graphqlRequest.postData, null, 2));

    const response = await route.fetch();
    const body = await response.json();
    graphqlResponse = body;

    console.log('\nGraphQL Response received. Number of pets:', body?.data?.feed?.pets?.length);

    await route.fulfill({ response });
  });

  console.log('Loading page...\n');
  await page.goto('https://nycacc.app/#/browse', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  console.log('\n=== RESULTS ===\n');

  if (graphqlResponse) {
    fs.writeFileSync('all-pets.json', JSON.stringify(graphqlResponse, null, 2));
    console.log('All pets data saved to all-pets.json');

    const pets = graphqlResponse?.data?.feed?.pets || [];
    console.log(`Total pets: ${pets.length}`);

    // Filter cats
    const cats = pets.filter(pet => pet.species?.toLowerCase() === 'cat' || pet.type?.toLowerCase() === 'cat');
    console.log(`Total cats: ${cats.length}`);

    if (cats.length > 0) {
      fs.writeFileSync('cats.json', JSON.stringify(cats, null, 2));
      console.log('Cats data saved to cats.json');

      console.log('\nSample cat:');
      console.log(JSON.stringify(cats[0], null, 2));
    }
  }

  await browser.close();
}

captureAPI().catch(console.error);
