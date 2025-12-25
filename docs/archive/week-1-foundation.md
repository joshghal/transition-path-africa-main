# Week 1: Foundation (Days 1-7)

**Goal:** Build core infrastructure - MCP server, static data, Gemini, parsing
**Deliverable:** Working prototype that analyzes contracts with legal grounding

---

## ⚠️ ARCHITECTURE UPDATE

This file references Firebase which has been replaced with static JSON:
| Old Approach | New Approach |
|--------------|--------------|
| Firebase Firestore | Static JSON files loaded at startup |
| `firebase.ts` | `data/canonical-cases.json` |
| `caseLawRef.get()` | `import CASES from './data/canonical-cases.json'` |
| Dual-source grounding | Gemini primary, static JSON for verification |

---

## Overview

By end of Week 1, you should have:
- ✅ MCP server running
- ✅ Static JSON data loaded (15 cases)
- ✅ Gemini integration with grounding
- ✅ PDF parsing working
- ✅ Basic issue detection (8 types)
- ✅ End-to-end flow: Upload PDF → Get grounded issues

---

## Day 1: MCP Server + Firebase Setup

### Morning: Project Setup

**Initialize Project:**
```bash
mkdir yaqeen-mcp
cd yaqeen-mcp
npm init -y
npm install typescript @types/node tsx
npm install @modelcontextprotocol/sdk
npm install firebase-admin
npm install @google/generative-ai
npx tsc --init
```

**Configure tsconfig.json:**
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

**Update package.json:**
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

### Afternoon: Firebase Setup

**Create Firebase Project:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create project: "yaqeen-legal-kb"
3. Enable Firestore Database (production mode)
4. Generate service account key → Save as `firebase-service-account.json`
5. Add to `.gitignore`

**Create Firebase Client (`src/firebase.ts`):**
```typescript
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import serviceAccount from '../firebase-service-account.json' assert { type: 'json' };

const app = initializeApp({
  credential: cert(serviceAccount as any)
});

export const db = getFirestore(app);

// Collection references
export const caseLawRef = db.collection('case_law');
export const issueTypesRef = db.collection('issue_types');
export const exploitsRef = db.collection('exploits');
export const lmaGuidanceRef = db.collection('lma_guidance');
export const patchesRef = db.collection('patches');
```

**Create Basic MCP Server (`src/server.ts`):**
```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server(
  { name: "yaqeen", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// TODO: Add tool handlers here

const transport = new StdioServerTransport();
await server.connect(transport);
```

**Test:**
```bash
npm run dev
# Should run without errors
```

### Success Criteria:
- [ ] Project builds without errors
- [ ] Firebase connects successfully
- [ ] MCP server starts
- [ ] Can read/write test document to Firestore

---

## Day 2: Firebase Schema + Seed Data

### Morning: Define Schema

**Create Types (`src/types.ts`):**
```typescript
export interface CaseLaw {
  id: string;
  canonical_citation: string;
  alternative_citations: string[];
  short_name: string;
  title: string;
  year: number;
  jurisdiction: string;
  court_level: "SUPREME" | "APPELLATE" | "TRIAL";
  issue_types: string[];
  summary: string;
  key_holding: string;
  authority_tier: 1 | 2 | 3;
  citation_count: number;
  status: "CANONICAL" | "EMERGING" | "DISPUTED";
  verified_by: string;
  last_verified: string;
  url: string;
  pdf_url?: string;
}

export interface IssueType {
  id: string;
  name: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  common_clauses: string[];
  roast_template: string;
  legal_basis: string;
  canonical_precedents: string[];
  emerging_precedents: EmergingCase[];
}

export interface EmergingCase {
  case_id: string;
  found_by: "gemini" | "manual";
  found_date: string;
  verification_count: number;
  notes: string;
}

export interface Clause {
  id: string;
  section: string;
  text: string;
  type: ClauseType;
}

export type ClauseType = 
  | "MAC"
  | "financial_covenant"
  | "representation"
  | "default"
  | "definition"
  | "general";

export interface Issue {
  id: string;
  type: string;
  severity: string;
  clauseId: string;
  clauseText: string;
  section: string;
}

export interface GroundedIssue extends Issue {
  answer: string;
  citations: Citation[];
  legalBasis: string;
  roast?: string;
  certaintyLevel?: string;
  _debug?: any;
}

export interface Citation {
  title: string;
  citation: string;
  year: number;
  url: string;
}
```

### Afternoon: Seed Database

**Create Seed Script (`src/seed-firebase.ts`):**
```typescript
import { caseLawRef, issueTypesRef } from './firebase.js';
import type { CaseLaw, IssueType } from './types.js';

async function seedDatabase() {
  console.log('🌱 Seeding Firebase...');
  await seedCaseLaw();
  await seedIssueTypes();
  console.log('✅ Complete!');
}

async function seedCaseLaw() {
  const cases: CaseLaw[] = [
    {
      id: 'hexion_huntsman_2008',
      canonical_citation: 'Hexion Specialty Chemicals, Inc. v. Huntsman Corp., 965 A.2d 715 (Del. Ch. 2008)',
      alternative_citations: ['Hexion v. Huntsman', '965 A.2d 715'],
      short_name: 'Hexion',
      title: 'Hexion Specialty Chemicals, Inc. v. Huntsman Corp.',
      year: 2008,
      jurisdiction: 'Delaware Chancery',
      court_level: 'APPELLATE',
      issue_types: ['vague_definition', 'mac_clause'],
      summary: 'Court refused to enforce MAC clause due to vague definition.',
      key_holding: 'MAC clauses must provide objective, measurable criteria.',
      authority_tier: 1,
      citation_count: 847,
      status: 'CANONICAL',
      verified_by: 'manual_seed',
      last_verified: '2024-12-20',
      url: 'https://law.justia.com/cases/delaware/court-of-chancery/2008/34306.html'
    },
    // TODO: Add 14-19 more canonical cases
    // Key cases to include:
    // - Scamell v. Ouston [1941] (circular definitions)
    // - Akorn v. Fresenius (2018) (MAC enforceability)
    // - IBP v. Tyson Foods (2001) (MAC standards)
    // - Add cases on: outdated references, vague covenants, etc.
  ];

  for (const c of cases) {
    await caseLawRef.doc(c.id).set(c);
    console.log(`  ✓ ${c.short_name}`);
  }
}

async function seedIssueTypes() {
  const issueTypes: IssueType[] = [
    {
      id: 'vague_definition',
      name: 'Vague Definition',
      description: 'Uses subjective terms without objective criteria',
      severity: 'HIGH',
      common_clauses: ['MAC', 'financial_covenant'],
      roast_template: 'This definition is too vague. Courts require objective criteria. See {case}. Replace with measurable standards.',
      legal_basis: 'Courts reject vague terms without objective criteria.',
      canonical_precedents: ['hexion_huntsman_2008'],
      emerging_precedents: []
    },
    // TODO: Add 9-14 more issue types:
    // - circular_definition
    // - outdated_reference
    // - missing_definition
    // - contradiction
    // - calculation_error
    // - jurisdictional_conflict
    // etc.
  ];

  for (const it of issueTypes) {
    await issueTypesRef.doc(it.id).set(it);
    console.log(`  ✓ ${it.name}`);
  }
}

seedDatabase().catch(console.error);
```

**Run Seed:**
```bash
npm run seed
```

**Verify in Firebase Console**

### Success Criteria:
- [ ] Firebase has 15-20 cases
- [ ] Firebase has 10+ issue types
- [ ] All data properly structured
- [ ] Can query data successfully

---

## Day 3: Gemini Integration

### Morning: Gemini Setup

**Get API Key:**
- Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
- Generate API key
- Add to `.env`: `GEMINI_API_KEY=your_key_here`

**Create Gemini Client (`src/gemini.ts`):**
```typescript
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export interface GeminiSearchResult {
  answer: string;
  sources: GeminiSource[];
  citations: any[];
}

export interface GeminiSource {
  title: string;
  url: string;
  snippet: string;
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
    sources: extractSources(response),
    citations: response.groundingMetadata?.groundingChunks || []
  };
}

function extractSources(response: any): GeminiSource[] {
  // TODO: Parse grounding metadata for sources
  return [];
}
```

### Afternoon: Test Gemini

**Test Script (`src/test-gemini.ts`):**
```typescript
import { searchLegalPrecedent } from './gemini.js';

async function test() {
  const result = await searchLegalPrecedent(
    "MAC clause enforceability vague definition case law"
  );
  
  console.log("Answer:", result.answer);
  console.log("Sources:", result.sources);
  console.log("Citations:", result.citations);
}

test();
```

**Run:**
```bash
tsx src/test-gemini.ts
```

### Success Criteria:
- [ ] Gemini API connects
- [ ] Returns search results
- [ ] Grounding metadata available
- [ ] Sources extractable

---

## Day 4: Dual-Source Grounding Engine

### All Day: Build Grounding Logic

**Create Grounding Module (`src/grounding.ts`):**
```typescript
import { caseLawRef, issueTypesRef } from './firebase.js';
import { searchLegalPrecedent } from './gemini.js';
import type { Issue, GroundedIssue } from './types.js';

export async function groundIssue(
  issue: Issue
): Promise<GroundedIssue> {
  // Step 1: Query both sources in parallel
  const [firebaseResults, geminiResults] = await Promise.all([
    queryFirebase(issue.type),
    searchGemini(issue)
  ]);

  // Step 2: Cross-reference silently
  const crossRef = await crossReferenceResults(
    firebaseResults,
    geminiResults
  );

  // Step 3: Synthesize single answer
  const synthesis = synthesizeAnswer(crossRef, issue);

  // Step 4: Return clean result
  return {
    ...issue,
    answer: synthesis.answer,
    citations: synthesis.topCitations,
    legalBasis: synthesis.legalBasis,
    certaintyLevel: synthesis.certaintyLevel,
    _debug: {
      firebaseCount: firebaseResults.cases.length,
      geminiCount: geminiResults.cases.length,
      verifiedCount: crossRef.matches.length
    }
  };
}

async function queryFirebase(issueType: string) {
  // TODO: Get issue type data
  // TODO: Get canonical cases
  // TODO: Return structured results
  return { cases: [], sources: [] };
}

async function searchGemini(issue: Issue) {
  const query = `case law "${issue.type}" contract enforceability`;
  const results = await searchLegalPrecedent(query);
  
  // TODO: Parse results into structured format
  return { cases: [], sources: [] };
}

async function crossReferenceResults(firebase: any, gemini: any) {
  // TODO: Match Gemini results to Firebase cases
  // TODO: Verify citations
  // TODO: Rank by authority
  // TODO: Filter low-quality sources
  return {
    matches: [],
    newCases: [],
    ignored: [],
    score: { verified: 0, total: 0, percentage: 0 }
  };
}

function synthesizeAnswer(crossRef: any, issue: Issue) {
  // TODO: Rank sources by authority
  // TODO: Pick top 2-3 citations
  // TODO: Build clean answer
  return {
    answer: "",
    topCitations: [],
    legalBasis: "",
    certaintyLevel: "uncertain"
  };
}
```

**Key Functions to Implement:**
- `findFirebaseMatch()` - Match Gemini citations to Firebase cases
- `rankByAuthority()` - Sort by authority tier
- `isHighQualitySource()` - Filter blogs/Wikipedia
- `fuzzyMatch()` - String similarity for citation matching

### Success Criteria:
- [ ] Queries both sources in parallel
- [ ] Cross-references results
- [ ] Ranks by authority
- [ ] Returns clean synthesis

---

## Day 5: PDF Parsing

### Morning: Install & Setup

**Install PDF Library:**
```bash
npm install pdf-parse
```

**Create Parser (`src/parser.ts`):**
```typescript
import pdf from 'pdf-parse';
import type { Clause, ClauseType } from './types.js';

export async function parsePDF(buffer: Buffer): Promise<string> {
  const data = await pdf(buffer);
  return data.text;
}

export function extractClauses(text: string): Clause[] {
  const clauses: Clause[] = [];
  
  // Split by section headers (e.g., "1. ", "2.1 ")
  const sections = text.split(/\n(\d+\.(?:\d+)?)\s+/);
  
  for (let i = 1; i < sections.length; i += 2) {
    const section = sections[i];
    const content = sections[i + 1]?.trim();
    
    if (content) {
      clauses.push({
        id: `clause_${i}`,
        section: section,
        text: content,
        type: detectClauseType(content)
      });
    }
  }
  
  return clauses;
}

function detectClauseType(text: string): ClauseType {
  const lower = text.toLowerCase();
  
  if (lower.includes("material adverse")) return "MAC";
  if (lower.includes("ebitda") || lower.includes("covenant")) {
    return "financial_covenant";
  }
  if (lower.includes("represent") || lower.includes("warranty")) {
    return "representation";
  }
  if (lower.includes("event of default")) return "default";
  if (lower.includes("means") || lower.includes("defined as")) {
    return "definition";
  }
  
  return "general";
}
```

### Afternoon: Test Parsing

**Test Script:**
```typescript
import fs from 'fs';
import { parsePDF, extractClauses } from './parser.js';

async function test() {
  const buffer = fs.readFileSync('test-contract.pdf');
  const text = await parsePDF(buffer);
  const clauses = extractClauses(text);
  
  console.log(`Extracted ${clauses.length} clauses`);
  console.log('Types:', clauses.map(c => c.type));
}

test();
```

**Test with sample LMA document**

### Success Criteria:
- [ ] Parses PDF to text
- [ ] Extracts clauses by section
- [ ] Classifies clause types
- [ ] Works with real LMA docs

---

## Day 6: Issue Detection

### All Day: Build Detector

**Create Issue Detector (`src/detector.ts`):**
```typescript
import type { Clause, Issue } from './types.js';

export function detectIssues(clauses: Clause[]): Issue[] {
  const issues: Issue[] = [];
  
  for (const clause of clauses) {
    // Check for vague terms
    if (hasVagueTerms(clause)) {
      issues.push(createIssue("vague_definition", clause));
    }
    
    // Check for circular definitions
    if (isCircularDefinition(clause)) {
      issues.push(createIssue("circular_definition", clause));
    }
    
    // Check for outdated references
    if (hasOutdatedReferences(clause)) {
      issues.push(createIssue("outdated_reference", clause));
    }
  }
  
  return issues;
}

function hasVagueTerms(clause: Clause): boolean {
  const vagueTerms = [
    "reasonable", "adequate", "sufficient",
    "appropriate", "material", "substantial"
  ];
  const text = clause.text.toLowerCase();
  return vagueTerms.some(term => text.includes(term));
}

function isCircularDefinition(clause: Clause): boolean {
  if (clause.type !== "definition") return false;
  
  // Check if definition uses term being defined
  const match = clause.text.match(/^["'](.+?)["']\s+means/i);
  if (!match) return false;
  
  const term = match[1].toLowerCase();
  const rest = clause.text.substring(match[0].length).toLowerCase();
  
  return rest.includes(term);
}

function hasOutdatedReferences(clause: Clause): boolean {
  const outdatedTerms = ["libor", "telex", "facsimile", "fax"];
  const text = clause.text.toLowerCase();
  return outdatedTerms.some(term => text.includes(term));
}

function createIssue(type: string, clause: Clause): Issue {
  return {
    id: `issue_${Date.now()}_${Math.random()}`,
    type: type,
    severity: determineSeverity(type),
    clauseId: clause.id,
    clauseText: clause.text,
    section: clause.section
  };
}

function determineSeverity(type: string): string {
  const severityMap: Record<string, string> = {
    circular_definition: "CRITICAL",
    outdated_reference: "CRITICAL",
    vague_definition: "HIGH",
    missing_definition: "MEDIUM"
  };
  return severityMap[type] || "MEDIUM";
}
```

### Success Criteria:
- [ ] Detects 5+ issue types
- [ ] Assigns correct severity
- [ ] No false positives on clean clauses

---

## Day 7: Integration & End-to-End Test

### Morning: MCP Tools

**Add Tools to Server (`src/server.ts`):**
```typescript
import { parsePDF, extractClauses } from './parser.js';
import { detectIssues } from './detector.js';
import { groundIssue } from './grounding.js';

server.setRequestHandler("tools/list", async () => ({
  tools: [{
    name: "analyze_contract",
    description: "Upload and analyze contract PDF",
    inputSchema: {
      type: "object",
      properties: {
        filename: { type: "string" }
      },
      required: ["filename"]
    }
  }]
}));

server.setRequestHandler("tools/call", async (request) => {
  if (request.params.name === "analyze_contract") {
    const { filename } = request.params.arguments;
    
    // Parse PDF
    const buffer = await fs.readFile(filename);
    const text = await parsePDF(buffer);
    const clauses = extractClauses(text);
    
    // Detect issues
    const issues = detectIssues(clauses);
    
    // Ground each issue
    const groundedIssues = await Promise.all(
      issues.map(issue => groundIssue(issue))
    );
    
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          totalIssues: groundedIssues.length,
          critical: groundedIssues.filter(i => i.severity === "CRITICAL").length,
          issues: groundedIssues
        }, null, 2)
      }]
    };
  }
  
  throw new Error("Tool not found");
});
```

### Afternoon: Test Complete Flow

**Test Workflow:**
1. Upload sample LMA PDF
2. Verify parsing extracts clauses
3. Verify issue detection finds problems
4. Verify grounding returns citations
5. Check response format

**Debug and fix issues**

### Success Criteria:
- [ ] Can upload and analyze PDF
- [ ] Returns grounded issues with citations
- [ ] Response time < 20 seconds
- [ ] No crashes on real documents

---

## Week 1 Checklist

Before moving to Week 2, verify:

- [ ] **MCP Server:** Running and handling tool calls
- [ ] **Firebase:** Connected with 15-20 cases seeded
- [ ] **Gemini:** Returns search results with grounding
- [ ] **Parsing:** Extracts clauses from PDFs
- [ ] **Detection:** Identifies 5+ issue types
- [ ] **Grounding:** Dual-source synthesis working
- [ ] **End-to-End:** Upload → Grounded results

**If any are ❌, fix before Week 2!**

---

## Troubleshooting

**MCP server not starting:**
- Check `tsconfig.json` module settings
- Verify all imports use `.js` extension
- Check for syntax errors

**Firebase connection fails:**
- Verify service account JSON path
- Check Firebase project permissions
- Ensure Firestore is enabled

**Gemini returns no results:**
- Verify API key is correct
- Check query format
- Test with simple query first

**Parsing misses clauses:**
- Check section number regex
- Try different PDF (some are poorly formatted)
- Add logging to see what's extracted

---

## Next: Week 2

With foundation complete, Week 2 focuses on:
- Roast generation with Yaqeen's voice
- Artifact components
- UI/UX integration

**Good luck! 🚀**