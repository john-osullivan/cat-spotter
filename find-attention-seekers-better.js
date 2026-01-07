const fs = require('fs');

// Read the cats data
const cats = JSON.parse(fs.readFileSync('cats.json', 'utf8'));

/**
 * Check if description indicates the cat seeks/demands attention
 * Looking for positive indicators, not just the word "attention"
 */
function seeksAttention(description) {
  if (!description) return false;

  const text = description.toLowerCase();

  // Positive indicators of attention-seeking behavior
  const positivePatterns = [
    /velcro/,
    /clingy/,
    /follows?\s+you\s+(around|everywhere)/,
    /shadow/,
    /always\s+(?:wants?|needs?)\s+to\s+be\s+(?:with|near|by)\s+you/,
    /needy/,
    /lap\s+cat/,
    /loves?\s+to\s+be\s+held/,
    /attention.{0,15}seeker/,
    /demand(?:s|ing)?\s+attention/,
    /craves?\s+attention/,
    /loves?\s+attention/,
    /thrives?\s+on\s+attention/,
    /center\s+of\s+attention/,
    /constant\s+companion/,
    /always\s+(?:wants?|seeks?)\s+attention/,
    /follow(?:s|ing)?\s+(?:me|you)\s+from\s+room\s+to\s+room/,
    /(?:never|always)\s+(?:far|away)\s+from/,
    /(?:wants?|loves?)\s+to\s+be\s+(?:by|near|with)\s+(?:you|me)/,
    /sociable\s+and\s+affectionate/,
    /very\s+affectionate/,
    /extremely\s+affectionate/,
    /loves?\s+to\s+cuddle/,
    /cuddl(?:y|e\s+bug)/,
    /people.{0,10}oriented/,
  ];

  // Negative indicators (things that suggest independent/low-maintenance)
  const negativePatterns = [
    /(?:doesn't|does\s+not|don't|do\s+not)\s+need\s+(?:much|constant|a\s+lot\s+of)?\s*attention/,
    /(?:doesn't|does\s+not|don't|do\s+not)\s+(?:want|require|demand)\s+(?:much|constant|a\s+lot\s+of)?\s*attention/,
    /independent/,
    /low.{0,5}maintenance/,
    /aloof/,
    /solo/,
    /prefers?\s+(?:to\s+be\s+)?(?:alone|by\s+(?:himself|herself|themselves))/,
  ];

  const hasPositive = positivePatterns.some(pattern => pattern.test(text));
  const hasNegative = negativePatterns.some(pattern => pattern.test(text));

  // Only return true if has positive indicators and no negative ones
  return hasPositive && !hasNegative;
}

const attentionSeekingCats = cats.filter(cat => seeksAttention(cat.summaryHtml));

console.log(`Found ${attentionSeekingCats.length} cats that seek/demand attention:\n`);

attentionSeekingCats.forEach(cat => {
  console.log(`- ${cat.name}`);
});

console.log('\n' + '='.repeat(60));
console.log('Sample descriptions:\n');

// Show first 3 as samples
attentionSeekingCats.slice(0, 3).forEach(cat => {
  console.log(`\n${cat.name}:`);
  console.log(cat.summaryHtml.substring(0, 300) + '...\n');
});
