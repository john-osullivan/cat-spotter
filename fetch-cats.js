const https = require('https');
const crypto = require('crypto');

/**
 * Generate a UUID
 */
function uuidv4() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older Node versions
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

/**
 * Sleep for a random duration between 500-1500ms to be polite to the server
 */
function randomSleep() {
  const duration = Math.floor(Math.random() * 1000) + 500; // 500-1500ms
  return new Promise(resolve => setTimeout(resolve, duration));
}

/**
 * Make an HTTPS request and return the response as a promise
 */
function httpsRequest(url, options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    });

    req.on('error', reject);

    if (postData) {
      req.write(JSON.stringify(postData));
    }

    req.end();
  });
}

/**
 * Get an access token from the pets API
 */
async function getToken() {
  const deviceId = uuidv4();

  const response = await httpsRequest('https://pets.mcgilldevtech.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 prospective-cat-parents-42',
      'Origin': 'https://nycacc.app',
      'Referer': 'https://nycacc.app/'
    }
  }, { deviceId, org: 'accofnyc' });

  if (!response || !response.access_token) {
    throw new Error(`Failed to get token: ${JSON.stringify(response)}`);
  }

  return response.access_token;
}

/**
 * Fetch all pets from the GraphQL API
 */
async function fetchPets(token) {
  const query = `
    fragment ACCPetFragment on Pet {
      id
      name
      age
      type
      species
      link
      gender
      summaryHtml
      weight
      location
      locationInShelter
      photos
      youTubeIds
      intakeDate
    }
    query ACCGetFeed {
      feed {
        __typename
        updated
        pets {
          ...ACCPetFragment
        }
      }
    }
  `;

  const response = await httpsRequest('https://pets.mcgilldevtech.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `bearer ${token}`,
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 prospective-cat-parents-42',
      'Origin': 'https://nycacc.app',
      'Referer': 'https://nycacc.app/'
    }
  }, { query });

  if (!response || !response.data || !response.data.feed) {
    throw new Error(`Unexpected API response: ${JSON.stringify(response)}`);
  }

  return response.data.feed.pets;
}

/**
 * Main function
 */
async function main() {
  try {
    console.log('Getting access token...');
    const token = await getToken();
    console.log('Token acquired:', token.substring(0, 50) + '...');

    console.log('Being polite to the server...');
    await randomSleep();

    console.log('\nFetching all pets...');
    const pets = await fetchPets(token);
    console.log(`Total pets fetched: ${pets.length}`);

    console.log('\nFiltering for cats...');
    const cats = pets.filter(pet =>
      pet.species?.toLowerCase() === 'cat' ||
      pet.type?.toLowerCase() === 'cat'
    );
    console.log(`Total cats found: ${cats.length}`);

    console.log('\n=== ALL AVAILABLE CATS ===\n');
    console.log(JSON.stringify(cats, null, 2));

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { getToken, fetchPets };
