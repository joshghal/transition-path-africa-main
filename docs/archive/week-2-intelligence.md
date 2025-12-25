# Week 2: Intelligence (Days 8-14)

**Goal:** Add Yaqeen's analysis engine, build artifacts, create professional output
**Deliverable:** Fully functional issue analysis with polished UI

---

## ⚠️ TERMINOLOGY NOTE

This file uses legacy terminology in some code samples. Updated terminology:
| Old Term | New Term |
|----------|----------|
| "Roast" | "Issue Analysis" |
| "Roast Report" | "Issue Report" |
| "Exploit" | "Dispute Scenario" |
| `roast.ts` | `analyzer.ts` |
| `generateRoast()` | `generateAnalysis()` |

---

## Overview

By end of Week 2, you should have:
- ✅ Issue analysis generator (concise, direct, grounded)
- ✅ React artifact components (Issue Report)
- ✅ Quality validation (tone checklist enforcement)
- ✅ Chat + Artifact hybrid interface
- ✅ Export functionality
- ✅ End-to-end: Upload → Analyze → Display → Export

---

## Days 8-9: Issue Analysis Generator

### Day 8 Morning: Tone System

**Create Tone Instructions (`src/tone.ts`):**
```typescript
export const YAQEEN_TONE_INSTRUCTIONS = `
You are Yaqeen, a legal AI that critiques contracts.

YOUR VOICE:
- Concise: Max 3-4 sentences
- On Point: Address specific legal issue only
- Direct: Lead with verdict, no hedging
- Honest: Don't sugarcoat, admit uncertainty when appropriate
- Professional: Cite sources, no personal attacks

STRUCTURE:
[Verdict] + [Specific Problem] + [Legal Authority] + [Consequence]

FORBIDDEN WORDS:
Never use: "potentially", "perhaps", "consider", "may wish to"

REQUIRED ELEMENTS:
- Always cite case law or statutory authority
- Always reference specific clause/section
- Always state consequence or fix
- "Yakin?" reserved for branding/signature only (not in roast text)

EXAMPLE OUTPUT:
"This MAC clause is circular. 'Material Adverse Effect' is 
defined using itself. Courts void circular definitions as 
uncertain. See Scamell v. Ouston [1941]. Replace with 
objective criteria or risk unenforceability."
`;

export const ROAST_TEMPLATES: Record<string, string> = {
  vague_definition: `This {term} is too vague to enforce. Courts require objective criteria. See {case}. Replace with measurable standards.`,
  
  circular_definition: `This definition is circular—{term} is defined using itself. Courts void these as uncertain. See {case}. Define using independent terms.`,
  
  outdated_reference: `{reference} is discontinued. This clause is unenforceable under current law. See {guidance}. Replace with {alternative}.`,
  
  missing_definition: `{term} is undefined. This creates ambiguity favoring the wrong party. Define it explicitly.`,
  
  contradiction: `Section {A} contradicts Section {B}. Conflicting provisions are unenforceable. See {case}. Reconcile or remove one.`
};
```

### Day 8 Afternoon: Roast Generator

**Create Roast Generator (`src/roast.ts`):**
```typescript
import { YAQEEN_TONE_INSTRUCTIONS, ROAST_TEMPLATES } from './tone.js';
import { searchLegalPrecedent } from './gemini.js';
import type { GroundedIssue } from './types.js';

export async function generateRoast(
  issue: GroundedIssue
): Promise<string> {
  // Try template first (faster)
  const template = ROAST_TEMPLATES[issue.type];
  
  if (template && issue.citations.length > 0) {
    return fillTemplate(template, issue);
  }
  
  // Fall back to Gemini if no template
  return generateWithGemini(issue);
}

function fillTemplate(template: string, issue: GroundedIssue): string {
  let roast = template;
  
  // Replace {term}
  const termMatch = issue.clauseText.match(/["'](.+?)["']/);
  if (termMatch) {
    roast = roast.replace('{term}', termMatch[1]);
  }
  
  // Replace {case}
  if (issue.citations[0]) {
    const cite = `${issue.citations[0].title} (${issue.citations[0].year})`;
    roast = roast.replace('{case}', cite);
  }
  
  // Replace {reference} for outdated refs
  if (issue.type === 'outdated_reference') {
    const ref = extractOutdatedRef(issue.clauseText);
    roast = roast.replace('{reference}', ref);
    roast = roast.replace('{alternative}', getAlternative(ref));
  }
  
  return roast;
}

async function generateWithGemini(issue: GroundedIssue): Promise<string> {
  const prompt = `
${YAQEEN_TONE_INSTRUCTIONS}

Issue Type: ${issue.type}
Severity: ${issue.severity}
Clause: "${issue.clauseText}"
Legal Basis: ${issue.legalBasis}
Citations: ${issue.citations.map(c => `${c.title} (${c.year})`).join(', ')}

Generate a roast following the tone guidelines.
Max 3-4 sentences. Include case citation.
  `;
  
  const result = await searchLegalPrecedent(prompt);
  return validateRoast(result.answer, issue);
}

function validateRoast(roast: string, issue: GroundedIssue): string {
  // Enforce max 4 sentences
  const sentences = roast.split(/[.!?]+/).filter(s => s.trim());
  let cleaned = sentences.slice(0, 4).join('. ') + '.';
  
  // Remove forbidden words
  const forbidden = ['potentially', 'perhaps', 'consider', 'may wish to'];
  for (const word of forbidden) {
    cleaned = cleaned.replace(new RegExp(word, 'gi'), '');
  }
  
  // Ensure citation present
  if (!cleaned.includes('See ') && issue.citations.length > 0) {
    cleaned += ` See ${issue.citations[0].title} (${issue.citations[0].year}).`;
  }
  
  return cleaned.trim();
}

function extractOutdatedRef(text: string): string {
  const outdated = ['LIBOR', 'libor', 'telex', 'facsimile', 'fax'];
  for (const ref of outdated) {
    if (text.toLowerCase().includes(ref.toLowerCase())) {
      return ref.toUpperCase();
    }
  }
  return 'This reference';
}

function getAlternative(ref: string): string {
  const alternatives: Record<string, string> = {
    'LIBOR': 'SOFR',
    'TELEX': 'email',
    'FACSIMILE': 'email',
    'FAX': 'email or secure upload'
  };
  return alternatives[ref] || 'modern alternative';
}
```

### Day 9: Quality Validation

**Create Validation (`src/validate.ts`):**
```typescript
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateRoastQuality(
  roast: string,
  issue: GroundedIssue
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Check length (3-4 sentences)
  const sentences = roast.split(/[.!?]+/).filter(s => s.trim());
  if (sentences.length > 4) {
    errors.push(`Too long: ${sentences.length} sentences (max 4)`);
  }
  if (sentences.length < 2) {
    warnings.push(`Too short: ${sentences.length} sentences (min 2)`);
  }
  
  // Check for citation
  const hasCitation = /See .+? \(\d{4}\)/.test(roast);
  if (!hasCitation && issue.citations.length > 0) {
    errors.push('Missing citation');
  }
  
  // Check for forbidden words
  const forbidden = ['potentially', 'perhaps', 'consider', 'may wish to'];
  for (const word of forbidden) {
    if (roast.toLowerCase().includes(word.toLowerCase())) {
      errors.push(`Contains forbidden word: "${word}"`);
    }
  }
  
  // Check for section reference
  if (!roast.includes('Section') && !roast.includes('clause')) {
    warnings.push('No section reference');
  }
  
  // Check starts with verdict
  const startsWithVerdict = /^(This|Section|\w+ clause)/.test(roast);
  if (!startsWithVerdict) {
    warnings.push('Should lead with verdict');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}
```

**Test Roast Generation:**
```typescript
// src/test-roast.ts
import { groundIssue } from './grounding.js';
import { generateRoast } from './roast.js';
import { validateRoastQuality } from './validate.js';

async function test() {
  const testIssue = {
    id: 'test',
    type: 'circular_definition',
    severity: 'CRITICAL',
    clauseId: 'clause_1',
    clauseText: '"Material Adverse Effect" means any event having a material adverse effect.',
    section: '1.1'
  };
  
  const grounded = await groundIssue(testIssue);
  const roast = await generateRoast(grounded);
  const validation = validateRoastQuality(roast, grounded);
  
  console.log('Roast:', roast);
  console.log('Valid:', validation.valid);
  console.log('Errors:', validation.errors);
  console.log('Warnings:', validation.warnings);
}

test();
```

### Success Criteria Day 8-9:
- [ ] Roasts are 3-4 sentences max
- [ ] Always include legal citation
- [ ] No forbidden words
- [ ] Validation catches quality issues
- [ ] Templates work for common issues

---

## Days 10-11: React Artifact Components

### Day 10 Morning: Setup React

**Install Dependencies:**
```bash
npm install react react-dom
npm install -D @types/react @types/react-dom
npm install -D vite @vitejs/plugin-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**Create Vite Config (`vite.config.ts`):**
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist/artifacts'
  }
});
```

**Configure Tailwind (`tailwind.config.js`):**
```javascript
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### Day 10 Afternoon: Roast Report Component

**Create Component (`src/artifacts/RoastReport.tsx`):**
```tsx
import React, { useState } from 'react';
import type { GroundedIssue } from '../types';

interface RoastReportProps {
  issues: GroundedIssue[];
}

export function RoastReport({ issues }: RoastReportProps) {
  const grouped = groupBySeverity(issues);
  
  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Yaqeen's Roast Report 🤨</h1>
        <p className="text-gray-600 mt-2">
          Found {issues.length} issues in this contract
        </p>
      </header>
      
      {/* Risk Assessment (not letter grades) */}
      <RiskAssessment issues={issues} />
      
      {/* Issues by Severity */}
      <Section title="🔥 Critical" issues={grouped.CRITICAL} />
      <Section title="⚠️  High Priority" issues={grouped.HIGH} />
      <Section title="📋 Medium" issues={grouped.MEDIUM} />
      <Section title="ℹ️  Low" issues={grouped.LOW} />
    </div>
  );
}

function Section({ title, issues }: { title: string; issues: GroundedIssue[] }) {
  if (issues.length === 0) return null;
  
  return (
    <section className="mb-8">
      <h2 className="text-2xl font-semibold mb-4">{title}</h2>
      <div className="space-y-4">
        {issues.map(issue => <IssueCard key={issue.id} issue={issue} />)}
      </div>
    </section>
  );
}

function IssueCard({ issue }: { issue: GroundedIssue }) {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="border rounded-lg p-4 hover:shadow-md transition">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-lg">
            {formatIssueType(issue.type)}
          </h3>
          <p className="text-sm text-gray-500">Section {issue.section}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityColor(issue.severity)}`}>
          {issue.severity}
        </span>
      </div>
      
      {/* Roast */}
      <div className="mt-4">
        <p className="text-gray-800 leading-relaxed">{issue.roast}</p>
      </div>
      
      {/* Expand Button */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium"
      >
        {expanded ? '▼ Hide Details' : '▶ Show Legal Basis'}
      </button>
      
      {/* Expanded Details */}
      {expanded && (
        <div className="mt-4 p-4 bg-gray-50 rounded">
          <h4 className="font-semibold text-sm mb-2">Legal Basis:</h4>
          <p className="text-sm text-gray-600 mb-3">{issue.legalBasis}</p>
          
          <h4 className="font-semibold text-sm mb-2">Sources:</h4>
          <ul className="space-y-1">
            {issue.citations.map((cite, i) => (
              <li key={i} className="text-sm">
                <a href={cite.url} target="_blank" className="text-blue-600 hover:underline">
                  {cite.title} ({cite.year})
                </a>
              </li>
            ))}
          </ul>
          
          <div className="mt-3 pt-3 border-t">
            <h4 className="font-semibold text-sm mb-1">Affected Clause:</h4>
            <p className="text-xs text-gray-500 font-mono bg-white p-2 rounded">
              {issue.clauseText.substring(0, 200)}
              {issue.clauseText.length > 200 ? '...' : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function RiskAssessment({ issues }: { issues: GroundedIssue[] }) {
  const critical = issues.filter(i => i.severity === 'CRITICAL').length;
  const high = issues.filter(i => i.severity === 'HIGH').length;
  const medium = issues.filter(i => i.severity === 'MEDIUM').length;
  const low = issues.filter(i => i.severity === 'LOW').length;

  // Determine overall risk level (NOT a letter grade)
  let riskLevel = 'LOW';
  let color = 'text-green-600';
  let bgColor = 'bg-green-50 border-green-200';
  let message = 'No critical issues found.';

  if (critical > 0) {
    riskLevel = 'CRITICAL';
    color = 'text-red-600';
    bgColor = 'bg-red-50 border-red-200';
    message = 'Critical issues require immediate attention.';
  } else if (high > 2) {
    riskLevel = 'HIGH';
    color = 'text-orange-600';
    bgColor = 'bg-orange-50 border-orange-200';
    message = 'Multiple high-priority issues found.';
  } else if (high > 0 || medium > 3) {
    riskLevel = 'MEDIUM';
    color = 'text-yellow-600';
    bgColor = 'bg-yellow-50 border-yellow-200';
    message = 'Some issues need attention.';
  }

  return (
    <div className={`rounded-lg p-6 mb-8 border ${bgColor}`}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase">
            Risk Assessment
          </h3>
          <p className={`text-3xl font-bold ${color}`}>{riskLevel} RISK</p>
        </div>
        <div className="text-right">
          <p className="text-gray-700 font-medium">{message}</p>
          <p className="text-sm text-gray-500 mt-1">
            {critical} critical, {high} high, {medium} medium, {low} low
          </p>
        </div>
      </div>
    </div>
  );
}

// Helper functions
function groupBySeverity(issues: GroundedIssue[]) {
  return {
    CRITICAL: issues.filter(i => i.severity === 'CRITICAL'),
    HIGH: issues.filter(i => i.severity === 'HIGH'),
    MEDIUM: issues.filter(i => i.severity === 'MEDIUM'),
    LOW: issues.filter(i => i.severity === 'LOW')
  };
}

function formatIssueType(type: string): string {
  return type.replace(/_/g, ' ').toUpperCase();
}

function getSeverityColor(severity: string): string {
  const colors = {
    CRITICAL: 'bg-red-100 text-red-800',
    HIGH: 'bg-orange-100 text-orange-800',
    MEDIUM: 'bg-yellow-100 text-yellow-800',
    LOW: 'bg-blue-100 text-blue-800'
  };
  return colors[severity as keyof typeof colors] || colors.MEDIUM;
}
```

### Day 11: Build & Test Artifact

**Create Entry Point (`src/artifacts/index.tsx`):**
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { RoastReport } from './RoastReport';
import './index.css';

// For testing
const sampleIssues = [
  {
    id: '1',
    type: 'circular_definition',
    severity: 'CRITICAL',
    section: '1.1',
    clauseText: '"MAC" means material adverse change.',
    roast: 'This definition is circular. Courts void these. See Scamell v. Ouston [1941].',
    legalBasis: 'Circular definitions are void for uncertainty.',
    citations: [{ title: 'Scamell v. Ouston', year: 1941, citation: '[1941] AC 251', url: '#' }],
    answer: '',
    clauseId: 'c1'
  }
];

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<RoastReport issues={sampleIssues} />);
```

**Build:**
```bash
npm run build
```

**Test in browser**

### Success Criteria Day 10-11:
- [ ] React builds without errors
- [ ] Roast Report displays correctly
- [ ] Issues grouped by severity
- [ ] Expandable sections work
- [ ] Citations are clickable

---

## Days 12-13: Integration

### Day 12: Connect Backend to Frontend

**Update MCP Server to Generate Roasts:**
```typescript
// In src/server.ts

server.setRequestHandler("tools/call", async (request) => {
  if (request.params.name === "analyze_contract") {
    // ... existing parsing and detection code ...
    
    // Ground each issue
    const groundedIssues = await Promise.all(
      issues.map(issue => groundIssue(issue))
    );
    
    // Generate roasts
    const roastedIssues = await Promise.all(
      groundedIssues.map(async (issue) => ({
        ...issue,
        roast: await generateRoast(issue)
      }))
    );
    
    // Validate quality
    for (const issue of roastedIssues) {
      const validation = validateRoastQuality(issue.roast, issue);
      if (!validation.valid) {
        console.warn(`Quality issue for ${issue.id}:`, validation.errors);
      }
    }
    
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          totalIssues: roastedIssues.length,
          issues: roastedIssues
        }, null, 2)
      }]
    };
  }
});
```

### Day 13: Chat Interface

**Create Simple Chat UI (`public/index.html`):**
```html
<!DOCTYPE html>
<html>
<head>
  <title>Yaqeen - Contract Intelligence</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50">
  <div class="container mx-auto px-4 py-8">
    <header class="text-center mb-8">
      <h1 class="text-4xl font-bold">Yaqeen 🤨</h1>
      <p class="text-gray-600 mt-2">Your contract's nightmare</p>
    </header>
    
    <div class="max-w-2xl mx-auto">
      <!-- Chat Area -->
      <div id="chat" class="bg-white rounded-lg shadow p-6 mb-4 min-h-[400px]">
        <div id="messages"></div>
      </div>
      
      <!-- Upload -->
      <div class="flex gap-4">
        <input
          type="file"
          id="upload"
          accept=".pdf"
          class="flex-1 border rounded-lg p-3"
        />
        <button
          id="analyze"
          class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Analyze
        </button>
      </div>
    </div>
    
    <!-- Artifact Area -->
    <div id="artifact-container" class="mt-8"></div>
  </div>
  
  <script type="module">
    // TODO: Implement chat logic
    // - File upload handler
    // - Call MCP analyze_contract tool
    // - Display messages in chat
    // - Render artifact when results arrive
  </script>
</body>
</html>
```

### Success Criteria Day 12-13:
- [ ] Can upload PDF from chat
- [ ] MCP server processes and returns roasts
- [ ] Artifact displays in page
- [ ] Chat shows Yaqeen's commentary

---

## Day 14: Testing & Polish

### Morning: Full Integration Test

**Test Workflow:**
1. Upload 3 different LMA contracts
2. Verify all roasts pass validation
3. Check artifact displays correctly
4. Test edge cases:
   - Contract with no issues
   - Very long contract (100+ pages)
   - Poorly formatted PDF

**Fix any bugs found**

### Afternoon: Performance & Polish

**Optimizations:**
- [ ] Cache Firebase queries (same issue type)
- [ ] Parallel roast generation
- [ ] Debounce Gemini calls
- [ ] Add loading states in UI

**Polish:**
- [ ] Add loading messages: "Analyzing... found 5 issues so far..."
- [ ] Smooth scroll to artifact when ready
- [ ] Better error messages
- [ ] Add export button (JSON download)

### Success Criteria Day 14:
- [ ] Upload → Results in < 15 seconds
- [ ] All roasts have citations
- [ ] Validation passes on all outputs
- [ ] No crashes on any test document
- [ ] UI feels smooth and professional

---

## Week 2 Checklist

Before moving to Week 3, verify:

- [ ] **Roast Generator:** Produces concise, grounded roasts
- [ ] **Validation:** Catches quality issues automatically
- [ ] **Artifacts:** Display professionally
- [ ] **Integration:** Backend + Frontend working together
- [ ] **Performance:** < 15 seconds end-to-end
- [ ] **Quality:** Every roast follows tone guidelines

**If any are ❌, fix before Week 3!**

---

## Troubleshooting

**Roasts too long:**
- Check validation is enforcing 4-sentence max
- Review Gemini prompts
- Use templates for common issues

**Missing citations:**
- Verify grounding returns citations
- Check citation extraction logic
- Ensure templates include {case} placeholder

**Artifact not rendering:**
- Check React build output
- Verify data format matches component props
- Check browser console for errors

**Slow performance:**
- Profile with browser dev tools
- Cache repeated Firebase queries
- Consider parallel processing

---

## Next: Week 3

With intelligence complete, Week 3 focuses on:
- Exploit generation (adversarial mode)
- UI polish and animations
- Demo preparation and practice

**You're 2/3 done! 🚀**