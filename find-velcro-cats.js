const fs = require('fs');

// Read the cats data
const cats = JSON.parse(fs.readFileSync('cats.json', 'utf8'));

/**
 * Check if description mentions "velcro"
 */
function mentionsVelcro(description) {
  if (!description) return false;
  return /velcro/i.test(description);
}

const velcroCats = cats.filter(cat => mentionsVelcro(cat.summaryHtml));

console.log(`Found ${velcroCats.length} cats whose descriptions mention "velcro":\n`);

velcroCats.forEach(cat => {
  console.log(`- ${cat.name}`);
});
