const fs = require('fs');

// Read the cats data
const cats = JSON.parse(fs.readFileSync('cats.json', 'utf8'));

/**
 * Check if description mentions demanding attention
 */
function mentionsDemandingAttention(description) {
  if (!description) return false;

  const text = description.toLowerCase();

  // Look for phrases related to demanding attention
  const patterns = [
    /demand(?:s|ing)?\s+attention/,
    /attention.{0,20}seeker/,
    /need(?:s)?\s+(?:a\s+lot\s+of\s+)?attention/,
    /want(?:s)?\s+(?:a\s+lot\s+of\s+)?attention/,
    /require(?:s)?\s+(?:a\s+lot\s+of\s+)?attention/,
    /craves?\s+attention/,
    /seek(?:s|ing)?\s+attention/,
    /constant\s+attention/,
    /lots?\s+of\s+attention/,
    /plenty\s+of\s+attention/,
    /need(?:s)?\s+to\s+be\s+the\s+center\s+of\s+attention/,
    /all\s+the\s+attention/
  ];

  return patterns.some(pattern => pattern.test(text));
}

const attentionDemandingCats = cats.filter(cat => mentionsDemandingAttention(cat.summaryHtml));

console.log(`Found ${attentionDemandingCats.length} cats whose descriptions mention demanding attention:\n`);

attentionDemandingCats.forEach(cat => {
  console.log(`- ${cat.name}`);
});
