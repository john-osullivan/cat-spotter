const fs = require('fs');

// Read the cats data
const cats = JSON.parse(fs.readFileSync('cats.json', 'utf8'));

/**
 * Parse weight from string like "8.9 lbs" or "8.84375 lbs"
 */
function parseWeight(weightStr) {
  if (!weightStr) return null;
  const match = weightStr.match(/([0-9.]+)/);
  return match ? parseFloat(match[1]) : null;
}

/**
 * Parse age from string like "3 Years" or "17 Years"
 */
function parseAge(ageStr) {
  if (!ageStr) return null;
  const match = ageStr.match(/(\d+)\s*Years?/i);
  return match ? parseInt(match[1]) : null;
}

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

console.log('Searching for cats matching your criteria...\n');
console.log('Criteria:');
console.log('- Weight: Less than 12 lbs');
console.log('- Age: At most 3 years old');
console.log('- Description mentions demanding attention\n');
console.log('=' .repeat(60));

const matchingCats = cats.filter(cat => {
  const weight = parseWeight(cat.weight);
  const age = parseAge(cat.age);
  const demandsAttention = mentionsDemandingAttention(cat.summaryHtml);

  // Check all criteria
  const weightMatch = weight !== null && weight < 12;
  const ageMatch = age !== null && age <= 3;

  return weightMatch && ageMatch && demandsAttention;
});

if (matchingCats.length === 0) {
  console.log('\nNo cats found matching all criteria.');
  console.log('\nLet me show you some statistics:');

  // Show some stats
  const underWeight = cats.filter(c => {
    const w = parseWeight(c.weight);
    return w !== null && w < 12;
  });

  const youngEnough = cats.filter(c => {
    const a = parseAge(c.age);
    return a !== null && a <= 3;
  });

  const attentionSeekers = cats.filter(c =>
    mentionsDemandingAttention(c.summaryHtml)
  );

  console.log(`- Cats under 12 lbs: ${underWeight.length}`);
  console.log(`- Cats 3 years or younger: ${youngEnough.length}`);
  console.log(`- Cats whose description mentions demanding attention: ${attentionSeekers.length}`);

  if (attentionSeekers.length > 0) {
    console.log('\n' + '=' .repeat(60));
    console.log('Cats that demand attention (ignoring weight/age):');
    console.log('=' .repeat(60));
    attentionSeekers.forEach(cat => {
      const weight = parseWeight(cat.weight);
      const age = parseAge(cat.age);
      console.log(`\n${cat.name}`);
      console.log(`  Age: ${cat.age}`);
      console.log(`  Weight: ${cat.weight}`);
      console.log(`  Location: ${cat.location}`);
      console.log(`  Link: ${cat.link}`);
    });
  }
} else {
  console.log(`\nFound ${matchingCats.length} cat(s) matching all criteria:\n`);

  matchingCats.forEach((cat, index) => {
    console.log(`${index + 1}. ${cat.name}`);
    console.log(`   Age: ${cat.age}`);
    console.log(`   Weight: ${cat.weight}`);
    console.log(`   Location: ${cat.location}`);
    console.log(`   Link: ${cat.link}`);
    console.log();
  });
}
