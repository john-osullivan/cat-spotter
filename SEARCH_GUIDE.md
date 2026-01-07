# NYC ACC Cat Search Guide

Last Updated: 2026-01-06

## Quick Start

To refresh the cat data and re-run the search:

```bash
# 1. Fetch latest cats from NYC ACC website
PLAYWRIGHT_BROWSERS_PATH=0 node get-cats.js > cats.json

# 2. Analyze for attention-seeking cats with cat/child compatibility
# Use the Explore agent with agentic inference (see below)
```

## Search Objective

Find cats that:
1. **Genuinely seek/demand attention** (not just friendly when approached)
2. **Have lived successfully with other cats** (entering home with existing cat)
3. **Have lived successfully with children** (planning children within 2 years)

## Why This Search Is Difficult

Out of 270 cats:
- Only **9.3% (25 cats)** genuinely seek/demand attention
- Only **~4% (7-8 cats)** have documented cat compatibility
- Only **~2% (4 cats)** have documented child compatibility
- Only **~1% (2 cats)** meet ALL criteria

## Critical Methodology Lessons

### ❌ Don't Use Deterministic Pattern Matching

Hardcoded regex patterns produce too many false positives/negatives:

**False Positive Example:**
- Pattern matches: "constant attention"
- Actual text: "doesn't need constant **attention**"
- Result: Incorrectly flagged as attention-seeking

**False Negative Example:**
- Description: "cuddle bug" (matches pattern)
- But also says: "shy, prefers to come when ready"
- Result: NOT actually attention-seeking, just friendly on cat's terms

### ✅ Use Agentic Inference Instead

Use AI to read and understand full context:

```bash
# Ask the Explore agent to analyze cats.json
# Provide clear criteria and let it use inference
# See example prompt in this guide below
```

## Understanding Cat Descriptions

### Description Structure

Cat descriptions often contain **multiple reports from different sources over time**:

1. **"My foster writes:"** → Most recent, real home experience (HIGHEST PRIORITY)
2. **"A volunteer writes:"** → Single interaction observation
3. **"Member of public writes:"** → Previous owner report
4. **"What my friends at ACC say about me:"** → Initial shelter assessment (LOWEST PRIORITY)

### Critical Insight: Prioritize Foster Reports

**Shelter assessments are often stress-influenced and contradict later foster reports.**

#### Example Contradictions Found:

**Hubba Bubba:**
- Shelter: "Adult-only home recommended"
- Member of Public: "Comfortable being handled by children and adults"
- **Conclusion:** Foster/public evidence overrides shelter caution

**Cardi:**
- Shelter: "Adult-only, no other cats or dogs"
- Foster: "Sweet, affectionate, highly adaptable"
- **Conclusion:** Shelter assessment based on facility stress, not true personality

**Papi Chulo:**
- Shelter: "Adult-only, bite/scratch history"
- Foster: "Loving, cuddly, no aggression shown"
- **Conclusion:** Problematic shelter behavior didn't manifest in home

### Always Ask: "What's the most recent report?"

When analyzing compatibility, look for:
- Foster reports that mention other cats/children
- Updates that contradict initial assessments
- Progressive behavior improvements over time

## Attention-Seeking Indicators

### ✅ Genuine Attention-Seekers

Look for these behaviors:
- Follows human from room to room
- Described as "velcro" or "shadow" cat
- Actively seeks interaction (not just accepts it)
- Constantly wants to be near people
- Described as needy, clingy, or demanding
- Loves lap time, cuddling, being held
- Greets you at the door
- Supervises activities (cooking, bathroom, etc.)
- Talks/chirps to get attention

**Key phrase patterns:**
- "always wants to be near"
- "follows me everywhere"
- "constant companion"
- "my little shadow"
- "demands attention"
- "loves attention"
- "thrives on attention"

### ❌ NOT Attention-Seeking

Exclude cats with these traits:
- Independent or low-maintenance
- "Likes attention on their terms"
- "Prefers to call the shots"
- "Will come to you when ready"
- Shy, takes time to warm up
- Described as aloof or solo
- Enjoys their own space
- Content to be alone

**Even if they eventually become affectionate, if they're independent-minded, they're not attention-seekers.**

## Example Agent Prompt

```
Analyze cats.json and identify cats that genuinely seek or demand attention.

Look for cats that:
- Follow humans constantly
- Are described as "velcro" or "shadow" cats
- Actively seek human interaction
- Want to be with their person all the time
- Are needy, clingy, or attention-seeking

EXCLUDE cats that are:
- Independent or low-maintenance
- Shy or take time to warm up (even if eventually affectionate)
- Like attention "on their terms" or when they choose
- Content to be alone or in their own space

Pay attention to nuance. A cat described as a "cuddle bug" but also
"shy" and "prefers to come to you when ready" is NOT attention-seeking.

For each attention-seeking cat found, also check if their description
mentions:
- Living with other cats (successfully or not)
- Living with children (successfully or not)

IMPORTANT: Descriptions often contain multiple reports over time.
Prioritize foster reports over initial shelter assessments. If a
shelter says "adult-only" but a foster report says they did fine
with kids, trust the foster report.

Provide a list of:
1. All attention-seeking cats
2. Which ones have cat compatibility
3. Which ones have child compatibility
4. Any contradictions between shelter and foster reports
```

## Data Files

### `cats.json`
Raw data from NYC ACC website containing all available cats.

**To refresh:**
```bash
PLAYWRIGHT_BROWSERS_PATH=0 node get-cats.js > cats.json
```

### `search-config.yaml`
Search criteria, methodology, and current results. Update this file after each search.

### `SEARCH_GUIDE.md`
This file. Methodology and lessons learned.

## Current Top Candidates (2026-01-06)

### ⭐ **Gumish**
- Documented: Lived with cats AND children in previous home
- Attention-seeking: Yes (loves attention, not shy, excited to see visitors)

### ⭐ **Hubba Bubba**
- Documented: "Comfortable being handled by children and adults" + "great history with other feline friends"
- Attention-seeking: Yes (endlessly devoted, follows around, supervises)
- Note: Shelter recommended "adult-only" but member of public contradicts this

### Potential: **Toca Boca**
- Documented: Lived with cats in previous home
- Attention-seeking: Yes (little shadow, loves being involved in everything)
- Children: Unknown, but gentle temperament

### Possible: **Boom Chocolatta**
- Documented: Lived with cats, would love another cat to play with
- Attention-seeking: Yes (would be thrilled to be pet for hours)
- Children: Open to older children (not tiny humans)

## Next Steps When You Return

1. Refresh cat data: `PLAYWRIGHT_BROWSERS_PATH=0 node get-cats.js > cats.json`
2. Check if Gumish or Hubba Bubba are still available
3. If not, run inference analysis on new data
4. Look for foster reports that contradict shelter assessments
5. Prioritize cats with documented cat + child experience
6. Update `search-config.yaml` with new findings

## Why Only 2 Candidates?

The intersection of these three requirements is extremely narrow:
- Attention-seeking behavior: ~9% of cats
- Cat compatibility: ~4% of cats
- Child compatibility: ~2% of cats
- **All three together: ~1% of cats**

Most cats are either:
- Affectionate but independent (not attention-seeking)
- Attention-seeking but no documented cat/child experience
- Good with cats but not children (or vice versa)
- Shelter stress makes them appear incompatible when they're actually fine

**The key is finding cats with real home experience (foster reports) that document both compatibility requirements.**

## Rate Limiting Note

The script `get-cats.js` includes random delays (500-1500ms) between requests and uses the User-Agent string:
```
Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 prospective-cat-parents-42
```

This is to be respectful to the NYC ACC API server.
