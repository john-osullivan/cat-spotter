const { chromium } = require('playwright');

/**
 * Sleep for a random duration between 500-1500ms to be polite to the server
 */
function randomSleep() {
  const duration = Math.floor(Math.random() * 1000) + 500; // 500-1500ms
  return new Promise(resolve => setTimeout(resolve, duration));
}

/**
 * Fetch all available cats from NYC ACC website
 */
async function getCats() {
  const browser = await chromium.launch({
    headless: true,
    // Set a custom user agent with our identifier
    args: ['--user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 prospective-cat-parents-42']
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  let allPetsData = null;

  // Intercept the GraphQL request and response using route
  await page.route('**/graphql', async route => {
    const response = await route.fetch();
    const body = await response.json();

    if (body?.data?.feed?.pets) {
      allPetsData = body.data.feed.pets;
      console.log(`Captured ${allPetsData.length} pets from API`);
    }

    await route.fulfill({ response });
  });

  console.log('Loading NYC ACC website...');
  await page.goto('https://nycacc.app/#/browse', { waitUntil: 'networkidle' });

  console.log('Being polite to the server...');
  await randomSleep();

  // Wait a bit more to ensure all data is loaded
  await page.waitForTimeout(3000);

  await browser.close();

  if (!allPetsData) {
    throw new Error('Failed to capture pets data from the API');
  }

  console.log(`Total pets fetched: ${allPetsData.length}`);

  // Filter for cats only
  const cats = allPetsData.filter(pet =>
    pet.species?.toLowerCase() === 'cat' || pet.type?.toLowerCase() === 'cat'
  );

  console.log(`Total cats found: ${cats.length}`);

  return cats;
}

/**
 * Main function
 */
async function main() {
  try {
    const cats = await getCats();

    console.log('\n=== ALL AVAILABLE CATS ===\n');
    console.log(JSON.stringify(cats, null, 2));

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { getCats };
