# Yaqeen Implementation Plan (Reference)

**Project:** Yaqeen - Contract Stress-Testing & Dispute Risk Intelligence
**Tech Stack:** TypeScript, MCP, Gemini 2.0 Flash, Static JSON, React, FastAPI
**Goal:** Legally-grounded contract analyzer with LMA comparison

---

## ⚠️ ARCHITECTURE UPDATE

This file contains legacy implementation details. See `final-context.md` for current architecture:

| Old | New |
|-----|-----|
| Firebase | Static JSON |
| Confidence badges | Removed (no badge system) |
| "Roasts" | Issue Analysis |
| "Vulnerability reports" | Dispute Scenarios |
| 5 issue types | 8 issue types |

---

## THREE-PHASE STRUCTURE

- **Phase 1:** Core Pipeline (MCP + Static JSON + Gemini + Parsing)
- **Phase 2:** Features (Issue Analysis + LMA Comparison + Artifacts)
- **Phase 3:** Polish (Dispute Scenarios + FastAPI Quota + Demo)

---

## WEEK 1: FOUNDATION (Days 1-7)

### Day 1: MCP Server + Firebase Setup

**Goal:** Get infrastructure running

**Morning Tasks:**
```bash
# Initialize project
mkdir yaqeen-mcp && cd yaqeen-mcp
npm init -y
npm install typescript @types/node tsx
npm install @modelcontextprotocol/sdk
npm install firebase-admin
npm install @google/generative-ai
npm install pdf-parse
npx tsc --init
```

**Configure `tsconfig.json`:**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "esModuleInterop": true,
    "strict": true,
    "outDir": "./dist"
  }
}
```

**Update `package.json`:**
```json
{
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node dist/server.js",
    "dev": "tsx src/server.ts",
    "seed": "tsx src/seed-firebase.ts"
  }
}
```

**Afternoon: Firebase Setup**

1. Create Firebase project: "yaqeen-legal"
2. Enable Firestore
3. Generate service account key → `firebase-service-account.json`
4. Add to `.gitignore`

**Create Firebase client (`src/firebase.ts`):**
```typescript
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import serviceAccount from '../firebase-service-account.json' assert { type: 'json' };

const app = initializeApp({
  credential: cert(serviceAccount as any)
});

export const db = getFirestore(app);
export const caseLawRef = db.collection('case_law');
```

**Create MCP server (`src/server.ts`):**
```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server(
  { name: "yaqeen", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.log("Yaqeen MCP server running");
```

**✅ CHECKPOINT: Day 1**

Before proceeding, verify:
- [ ] TypeScript compiles without errors
- [ ] Firebase connects successfully
- [ ] MCP server starts without crashes
- [ ] Can write test document to Firestore

**If any ❌:**
- Compilation errors → Check `tsconfig.json` settings
- Firebase fails → Verify service account JSON path
- MCP errors → Check all imports use `.js` extension

---

### Day 2: Seed Firebase with 15 Real Cases

**Goal:** Load all canonical precedents

**Create types (`src/types.ts`):**
```typescript
export interface CaseLaw {
  id: string;
  canonical_citation: string;
  short_name: string;
  year: number;
  jurisdiction: 'UK';
  court_level: 'SUPREME' | 'APPELLATE' | 'TRIAL' | 'STATUTE' | 'REGULATORY';
  authority_tier: 1 | 2 | 3;
  isCanonical: true;
  issue_types: string[];
  key_holding: string;
  url: string;
}

export interface Citation {
  title: string;
  year: number;
  url: string;
  isCanonical?: boolean;
  confidence?: 'canonical' | 'recent' | 'established';
}
```

**Create seed script (`src/seed-firebase.ts`):**

Use the complete JSON from `curated-cases.md` - all 15 cases + 3 guidances.

```typescript
import { caseLawRef } from './firebase.js';

const ALL_CASES = [
  // Copy all 18 JSON objects from curated-cases.md
];

async function seedCaseLaw() {
  console.log('🌱 Seeding case law...\n');
  
  let tier1 = 0, tier2 = 0, tier3 = 0, guidance = 0;
  
  for (const c of ALL_CASES) {
    await caseLawRef.doc(c.id).set(c);
    
    if (c.authority_tier === 1) tier1++;
    else if (c.authority_tier === 2) tier2++;
    else tier3++;
    
    console.log(`  ✓ ${c.short_name} [${c.year}]`);
  }
  
  console.log(`\n✅ Seeded ${ALL_CASES.length} authorities`);
  console.log(`   • ${tier1} Supreme Court`);
  console.log(`   • ${tier2} Court of Appeal`);
  console.log(`   • ${tier3} Other authorities\n`);
}

seedCaseLaw().catch(console.error);
```

**Run seed:**
```bash
npm run seed
```

**✅ CHECKPOINT: Day 2**

Before proceeding, verify:
- [ ] Firebase has 18 documents in `case_law` collection
- [ ] All have `isCanonical: true`
- [ ] All have `authority_tier` set correctly
- [ ] Can query: `caseLawRef.where('isCanonical', '==', true).get()`

**If any ❌:**
- Missing docs → Re-run seed script
- Query fails → Check Firestore indexes
- Data malformed → Validate JSON structure

---

### Day 3: Gemini Integration

**Goal:** Connect Gemini with grounding enabled

**Get API key:**
- Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
- Generate key
- Add to `.env`: `GEMINI_API_KEY=your_key`

**Create Gemini client (`src/gemini.ts`):**
```typescript
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export interface GeminiSearchResult {
  answer: string;
  citations: GeminiCitation[];
}

export interface GeminiCitation {
  title: string;
  url: string;
  year?: number;
}

export async function searchLegalPrecedent(
  query: string
): Promise<GeminiSearchResult> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-exp",
    tools: [{
      googleSearchRetrieval: {
        dynamicRetrievalConfig: {
          mode: "MODE_DYNAMIC",
          dynamicThreshold: 0.7
        }
      }
    }]
  });

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: query }] }]
  });

  const response = result.response;
  
  return {
    answer: response.text(),
    citations: extractCitations(response)
  };
}

function extractCitations(response: any): GeminiCitation[] {
  const chunks = response.groundingMetadata?.groundingChunks || [];
  return chunks.map((chunk: any) => ({
    title: chunk.web?.title || 'Unknown',
    url: chunk.web?.uri || '',
    year: extractYear(chunk.web?.title)
  }));
}

function extractYear(title: string = ''): number | undefined {
  const match = title.match(/\[?(\d{4})\]?/);
  return match ? parseInt(match[1]) : undefined;
}
```

**Test script (`src/test-gemini.ts`):**
```typescript
import { searchLegalPrecedent } from './gemini.js';

async function test() {
  const result = await searchLegalPrecedent(
    "English law case circular definition void for uncertainty"
  );
  
  console.log("Answer:", result.answer);
  console.log("Citations:", result.citations);
}

test();
```

**Run test:**
```bash
tsx src/test-gemini.ts
```

**✅ CHECKPOINT: Day 3**

Before proceeding, verify:
- [ ] Gemini API connects successfully
- [ ] Returns legal analysis text
- [ ] Grounding metadata present
- [ ] Can extract citations from response

**If any ❌:**
- API key invalid → Regenerate in AI Studio
- No grounding → Check `tools` configuration
- No citations → Adjust `dynamicThreshold` value

---

### Day 4: Simplified Grounding Engine

**Goal:** Build verified anchor checking

**Create grounding module (`src/grounding.ts`):**
```typescript
import { caseLawRef } from './firebase.js';
import { searchLegalPrecedent } from './gemini.js';
import type { Issue, GroundedIssue, Citation } from './types.js';

export async function groundIssue(issue: Issue): Promise<GroundedIssue> {
  // Step 1: Query Gemini with grounding
  const query = buildQuery(issue);
  const geminiResult = await searchLegalPrecedent(query);
  
  // Step 2: Check each citation against canonical cases
  const enhancedCitations = await Promise.all(
    geminiResult.citations.map(cite => enhanceCitation(cite))
  );
  
  // Step 3: Return grounded issue with confidence badges
  return {
    ...issue,
    answer: geminiResult.answer,
    citations: enhancedCitations,
    legalBasis: geminiResult.answer
  };
}

function buildQuery(issue: Issue): string {
  const queries: Record<string, string> = {
    circular_definition: `English law case circular definition void for uncertainty contract`,
    vague_mac: `English law MAC clause material adverse effect enforceability vague terms`,
    outdated_reference: `LIBOR cessation FCA guidance outdated benchmark references`,
    missing_cross_reference: `English law missing cross-reference ambiguity contra proferentem`,
    inconsistent_terminology: `English law inconsistent terminology contract ambiguity`
  };
  
  return queries[issue.type] || `English law ${issue.type} contract enforceability`;
}

async function enhanceCitation(cite: GeminiCitation): Promise<Citation> {
  // Check if canonical
  const canonical = await checkIfCanonical(cite);
  
  return {
    title: cite.title,
    year: cite.year || extractYearFromTitle(cite.title),
    url: cite.url,
    isCanonical: canonical !== null,
    confidence: canonical ? 'canonical' : 
                cite.year && cite.year >= 2022 ? 'recent' : 
                'established'
  };
}

async function checkIfCanonical(cite: GeminiCitation): Promise<any> {
  if (!cite.year) return null;
  
  const snapshot = await caseLawRef
    .where('isCanonical', '==', true)
    .where('year', '==', cite.year)
    .get();
  
  // Fuzzy match by name
  const matches = snapshot.docs
    .map(doc => doc.data())
    .filter(c => fuzzyMatch(c.short_name, cite.title));
  
  return matches.length > 0 ? matches[0] : null;
}

function fuzzyMatch(canonical: string, gemini: string): boolean {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
  const c = clean(canonical);
  const g = clean(gemini);
  return c.includes(g) || g.includes(c);
}

function extractYearFromTitle(title: string): number {
  const match = title.match(/\[?(\d{4})\]?/);
  return match ? parseInt(match[1]) : new Date().getFullYear();
}
```

**Test grounding:**
```typescript
// src/test-grounding.ts
import { groundIssue } from './grounding.js';

const testIssue = {
  id: 'test1',
  type: 'circular_definition',
  severity: 'CRITICAL',
  clauseId: 'c1',
  clauseText: '"MAC" means material adverse change.',
  section: '1.1'
};

const grounded = await groundIssue(testIssue);
console.log('Grounded:', grounded);
console.log('Citations:', grounded.citations);
console.log('Canonical?:', grounded.citations.filter(c => c.isCanonical));
```

**✅ CHECKPOINT: Day 4**

Before proceeding, verify:
- [ ] Grounding returns legal analysis
- [ ] Citations have confidence badges
- [ ] Canonical cases flagged correctly
- [ ] No errors during fuzzy matching

**If any ❌:**
- No canonical matches → Improve fuzzy matching logic
- Wrong confidence → Check year extraction
- Slow performance → Add caching layer

---

### Days 5-7: Parsing, Detection, Integration

**(Same as original implementation plan - no changes needed)**

Refer to original `week-1-foundation.md` for:
- Day 5: PDF Parsing (pdf-parse + Gemini synthesis)
- Day 6: AI-Based Issue Detection
- Day 7: End-to-End Integration

**✅ CHECKPOINT: End of Week 1**

Before Week 2, verify:
- [ ] Upload PDF → Parse → Detect → Ground → Return results
- [ ] Results have confidence badges (Canonical/Recent/Established)
- [ ] Complete flow takes <20 seconds
- [ ] No crashes on real LMA documents

---

## WEEK 2: INTELLIGENCE (Days 8-14)

### Days 8-9: Roast Generator with Templates

**Goal:** Generate concise, validated roasts

**Create roast templates (`src/roast.ts`):**
```typescript
const ROAST_TEMPLATES: Record<string, string> = {
  circular_definition: `
This definition is circular—"{term}" is defined using itself. Courts void circular definitions as uncertain (Scamell v. Ouston [1941]). Without independent terms, the clause is unenforceable. Replace with objective criteria: {fix}.
  `.trim(),
  
  vague_mac: `
This MAC clause uses vague terms ("{term}") without objective criteria. Courts require measurable standards (Walford v. Miles [1992]). Risk: clause may be void for uncertainty. Add quantitative thresholds: {metrics}.
  `.trim(),
  
  outdated_reference: `
Reference to {reference} is legally obsolete—discontinued in {year}. Per {guidance}, this provision is now unenforceable. Replace with current alternative: {alternative}.
  `.trim(),
  
  missing_cross_reference: `
Section {section} references non-existent {item}. Missing cross-references create fatal ambiguity (Arnold v. Britton [2015]). Either add the missing {item} or remove the reference.
  `.trim(),
  
  inconsistent_terminology: `
Inconsistent terminology: "{term1}" in Section {A}, "{term2}" in Section {B}. Ambiguous terms construed against drafter (Chartbrook [2009]). Use one defined term consistently: "{preferred}".
  `.trim()
};

export async function generateRoast(issue: GroundedIssue): Promise<string> {
  // Try template first
  const template = ROAST_TEMPLATES[issue.type];
  if (template) {
    let roast = fillTemplate(template, issue);
    if (validateRoast(roast).valid) {
      return roast;
    }
  }
  
  // Fall back to Gemini if template fails
  return generateWithGemini(issue);
}

function fillTemplate(template: string, issue: GroundedIssue): string {
  let roast = template;
  
  // Extract term from clause
  const termMatch = issue.clauseText.match(/["'](.+?)["']/);
  if (termMatch) {
    roast = roast.replace('{term}', termMatch[1]);
  }
  
  // Add section reference
  roast = roast.replace('{section}', issue.section);
  
  // Type-specific replacements
  if (issue.type === 'outdated_reference') {
    const ref = extractOutdatedRef(issue.clauseText);
    roast = roast.replace('{reference}', ref);
    roast = roast.replace('{year}', getDiscontinuedYear(ref));
    roast = roast.replace('{alternative}', getAlternative(ref));
  }
  
  return roast;
}

function validateRoast(roast: string): { valid: boolean; error?: string } {
  const sentences = roast.split(/[.!?]+/).filter(s => s.trim());
  
  // STRICT: Reject if >5 sentences
  if (sentences.length > 5) {
    return { valid: false, error: `Too long: ${sentences.length} sentences (max 5)` };
  }
  
  // STRICT: Reject if <3 sentences
  if (sentences.length < 3) {
    return { valid: false, error: `Too short: ${sentences.length} sentences (min 3)` };
  }
  
  // STRICT: Must have citation
  if (!roast.match(/\(.*\[?\d{4}\]?\)/)) {
    return { valid: false, error: 'Missing case citation' };
  }
  
  return { valid: true };
}
```

**✅ CHECKPOINT: Days 8-9**

Before proceeding, verify:
- [ ] Templates generate valid roasts for all 5 types
- [ ] Validation rejects roasts >5 sentences
- [ ] Validation rejects roasts <3 sentences
- [ ] All roasts include case citations

---

### Days 10-14: Artifacts + Chat Integration

**(Same as original plan with confidence badge additions)**

Refer to original `week-2-intelligence.md` for:
- Days 10-11: React artifact components
- Days 12-13: Chat integration
- Day 14: Testing

**Key addition: Confidence Badge Component**

```tsx
// src/artifacts/ConfidenceBadge.tsx

export function ConfidenceBadge({ citation }: { citation: Citation }) {
  if (citation.isCanonical) {
    return (
      <span className="badge canonical" title="Verified Supreme Court precedent">
        ✓ Canonical
      </span>
    );
  }
  
  if (citation.confidence === 'recent') {
    return (
      <span className="badge recent" title="Emerging precedent (2022+)">
        ⚡ Recent
      </span>
    );
  }
  
  return (
    <span className="badge established" title="Established case law">
      📚 Established
    </span>
  );
}
```

**✅ CHECKPOINT: End of Week 2**

Before Week 3, verify:
- [ ] Roast reports display with confidence badges
- [ ] All badges show correct tooltips
- [ ] Chat + Artifact flow works smoothly
- [ ] Export includes badge information

---

## WEEK 3: POLISH (Days 15-21)

### Days 15-16: Vulnerability Reports (CONDITIONAL)

**✅ DECISION CHECKPOINT: Day 15 Morning**

```
IF roasts perfect AND ahead of schedule:
  → Proceed with vulnerability reports (safe version)
ELSE:
  → Skip vulnerability reports entirely
  → Use Days 15-16 as buffer for Week 2 cleanup
```

**If proceeding, implement safe version only:**

```typescript
// src/vulnerability.ts

export interface VulnerabilityReport {
  issue: GroundedIssue;
  riskAnalysis: string;
  scenarios: Scenario[];
  defensiveMeasures: string[];
}

interface Scenario {
  title: string;
  basis: string;
  outcome: string;
  impact: string;
  precedent: string;
}

export async function generateVulnerabilityReport(
  issue: GroundedIssue,
  authToken: string
): Promise<VulnerabilityReport> {
  // Authentication check
  if (authToken !== process.env.DEMO_PASSWORD) {
    throw new Error('UNAUTHORIZED: Feature requires authentication');
  }
  
  const prompt = `
Generate a vulnerability report (NOT attack playbook):

Issue: ${issue.type}
Clause: "${issue.clauseText}"

Provide:
1. Risk Analysis (2 sentences)
2. Two challenge scenarios (what-if, not how-to)
3. Defensive measures (specific fixes)

Format as JSON.
  `;
  
  const result = await searchLegalPrecedent(prompt);
  // Parse and structure response
  return parseVulnerabilityReport(result, issue);
}
```

**Authentication in MCP:**
```typescript
server.setRequestHandler("tools/call", async (request) => {
  if (request.params.name === "generate_vulnerability_report") {
    const { issueId, authToken } = request.params.arguments;
    
    try {
      const report = await generateVulnerabilityReport(issue, authToken);
      return { content: [{ type: "text", text: JSON.stringify(report) }] };
    } catch (error) {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            error: "FEATURE_LOCKED",
            message: "Vulnerability analysis requires authentication"
          })
        }]
      };
    }
  }
});
```

**✅ CHECKPOINT: Days 15-16**

If built:
- [ ] Vulnerability reports use safe format (no attack playbooks)
- [ ] Authentication works (demo password required)
- [ ] Public website shows "Feature Locked" message
- [ ] Reports cite legal precedent for scenarios

If skipped:
- [ ] Confirmed decision documented
- [ ] Extra time used for polish/testing

---

### Days 17-21: UI Polish + Demo Prep

**(Same as original `week-3-polish.md`)**

Refer to that document for:
- Days 17-18: UI polish + export
- Days 19-20: Demo preparation
- Day 21: Final testing

**Key Demo Addition: Confidence Badge Explanation**

Add to demo script (30 seconds):
"Every roast is grounded in real case law. But not all citations are equal. See this badge? 'Canonical' means it's one of 15 Supreme Court precedents we've verified. 'Recent' means Gemini found it in live search. You always know the strength of the authority."

**✅ CHECKPOINT: End of Week 3**

Before demo day, verify:
- [ ] Complete flow works reliably (<20 seconds)
- [ ] Confidence badges display and explain correctly
- [ ] All roasts have citations with badges
- [ ] Demo script includes badge explanation (30 sec)
- [ ] Backup video recorded
- [ ] Demo password set for vulnerability feature (if built)

---

## FINAL PRE-DEMO CHECKLIST

**Code:**
- [ ] All console.logs removed from production paths
- [ ] Error messages user-friendly
- [ ] Firebase credentials secured
- [ ] Gemini API key valid

**Data:**
- [ ] Firebase has 18 authorities
- [ ] All canonical cases have `isCanonical: true`
- [ ] All cases have correct `authority_tier`

**Features:**
- [ ] Roasts pass validation (3-5 sentences)
- [ ] Confidence badges show correctly
- [ ] Citations link to sources
- [ ] Vulnerability reports locked (if implemented)

**Demo:**
- [ ] 5-minute script memorized
- [ ] Backup video ready
- [ ] Demo contracts tested 10+ times
- [ ] Q&A answers prepared
- [ ] Contingency plans in place

---

## EMERGENCY CUTS (If Behind Schedule)

**Priority order (cut from bottom):**

1. ✂️ Vulnerability reports (Days 15-16)
2. ✂️ Export formats (keep JSON only)
3. ✂️ UI animations (functional > pretty)
4. ⛔ DO NOT CUT: Confidence badges (core innovation)
5. ⛔ DO NOT CUT: Roast validation (core quality)
6. ⛔ DO NOT CUT: Demo prep (Days 19-21)

---

**You've got this. Build something great.** 🚀