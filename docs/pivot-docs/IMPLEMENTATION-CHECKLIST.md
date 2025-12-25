# LMA Lens v2: Implementation Checklist

**Last Updated:** 2025-12-24
**Target:** LMA EDGE Hackathon Submission

---

## QUICK STATUS

| Module | Status | Priority |
|--------|--------|----------|
| Template Fingerprinting | NOT STARTED | P0 |
| Deviation Detection | NOT STARTED | P0 |
| LIBOR/RFR Scanner | NOT STARTED | P0 |
| ESG Greenwashing Detector | NOT STARTED | P1 |
| Output Formatting | NOT STARTED | P1 |
| Demo Contracts | NOT STARTED | P1 |
| Demo Script | NOT STARTED | P2 |

---

## WEEK 1: CORE INTELLIGENCE

### Day 1-2: Template Fingerprinting

**Goal:** Identify which LMA template version a contract is based on.

- [ ] Create `src/template-matcher.ts`
- [ ] Define LMA template signatures (key clauses + section patterns)
- [ ] Implement fuzzy matching algorithm
- [ ] Test with 3 known LMA templates
- [ ] Output: `{ template: string, version: string, confidence: number, region: string }`

**Key Templates to Recognize:**
- LMA Investment Grade (2019, 2020, 2021, 2023, 2025)
- LMA Leveraged (2019, 2021, 2023)
- German Law variants
- South African Law variants

**Test Cases:**
```
Input: 2019 Investment Grade contract
Expected: { template: "Investment Grade", version: "2019", confidence: 0.85 }
```

---

### Day 3-4: Deviation Detection

**Goal:** Compare user clauses against LMA standard and show differences.

- [ ] Create `src/deviation-detector.ts`
- [ ] Load LMA standard clauses from data files
- [ ] Implement clause comparison (semantic, not just string match)
- [ ] Categorize deviations: `added | removed | modified`
- [ ] Return current LMA 2025 text for each deviation

**Output Structure:**
```typescript
interface Deviation {
  clauseSection: string;      // "4.2"
  clauseType: string;         // "MAC"
  deviationType: 'added' | 'removed' | 'modified';
  userText: string;           // What they have
  lmaStandardText: string;    // What LMA 2025 says
  severity: 'critical' | 'high' | 'medium' | 'low';
  recommendation: string;     // What to do
}
```

**Test Cases:**
- Contract with LIBOR reference → detect deviation from SOFR standard
- Contract with circular MAC → detect deviation from objective MAC

---

### Day 5-6: LIBOR/RFR Scanner

**Goal:** Detect outdated benchmark rate references.

- [ ] Create `src/libor-scanner.ts`
- [ ] Define LIBOR patterns: "LIBOR", "Screen Rate", "Reference Bank Rate"
- [ ] Check for RFR fallback clauses
- [ ] Generate issue with FCA citation
- [ ] Provide LMA 2025 SOFR/SONIA clause as replacement

**Patterns to Detect:**
```
CRITICAL (Outdated):
- "LIBOR"
- "London Interbank Offered Rate"
- "Screen Rate" (without RFR fallback)
- "Reference Banks" (LIBOR methodology)

OK (Current):
- "SOFR"
- "SONIA"
- "Term SOFR"
- "Compounded SOFR"
- "RFR" with proper fallback
```

**Citation:**
```
FCA Policy Statement PS21/2: LIBOR Cessation [2021]
"LIBOR ceased December 31, 2021; contracts must use alternative reference rates."
```

---

### Day 7: Integration Testing

- [ ] Run full pipeline: PDF → Parse → Template Match → Deviations → Issues
- [ ] Test with 5 different contract types
- [ ] Benchmark speed (<20 seconds target)
- [ ] Fix any integration bugs

---

## WEEK 2: ESG MODULE

### Day 8-9: SLL Principles Parser

**Goal:** Extract ESG-related clauses and KPIs from SLL agreements.

- [ ] Create `src/sll-parser.ts`
- [ ] Identify sustainability-linked clause patterns
- [ ] Extract KPI definitions
- [ ] Extract margin ratchet triggers
- [ ] Extract verification requirements

**Key Extractions:**
```typescript
interface SLLExtraction {
  kpis: Array<{
    metric: string;           // "Scope 1 GHG emissions"
    target: number;           // 25
    unit: string;             // "percent_reduction"
    baseline: number | null;  // 100000 (tonnes) or null if missing
    deadline: string;         // "2028"
  }>;
  marginRatchet: {
    reduction: number;        // 5 (bps)
    trigger: string;          // "Achievement of all SPTs"
  };
  verification: {
    required: boolean;
    provider: string | null;  // "Third-party auditor" or null
    standard: string | null;  // "ISO 14064" or null
  };
}
```

---

### Day 10-11: Greenwashing Detection

**Goal:** Check SLL against LMA Principles and flag risks.

- [ ] Create `src/greenwashing-detector.ts`
- [ ] Implement 5 greenwashing checks
- [ ] Generate compliance score (0-100)
- [ ] Provide specific fixes for each issue

**The 5 Checks:**

| # | Check | Pass Criteria | Fail Example |
|---|-------|---------------|--------------|
| 1 | **Measurable KPIs** | Quantitative target | "Improve ESG rating" |
| 2 | **Baseline Data** | Starting point defined | No baseline year |
| 3 | **Scope Coverage** | All material scopes | Scope 1 only |
| 4 | **Ambitious Targets** | Above BAU trajectory | 5% reduction (industry norm) |
| 5 | **Third-Party Verification** | Auditor specified | Self-reported only |

**Scoring:**
```
5/5 checks pass → GREEN (Compliant)
3-4/5 pass → AMBER (Review needed)
0-2/5 pass → RED (Greenwashing risk)
```

---

### Day 12-13: ESG Output Formatting

- [ ] Create compliance matrix visualization
- [ ] Traffic light scoring UI
- [ ] Specific fix recommendations
- [ ] LMA SLL Principles citations

**Output Example:**
```
ESG COMPLIANCE REPORT
====================

Overall Score: 60/100 (AMBER - Review Needed)

Check 1: Measurable KPIs       [GREEN] ✓
Check 2: Baseline Data         [RED]   ✗ Missing baseline year
Check 3: Scope Coverage        [AMBER] Scope 3 not included
Check 4: Ambitious Targets     [GREEN] ✓
Check 5: Verification          [RED]   ✗ No third-party auditor

RECOMMENDATIONS:
1. Add baseline: "Base year: 2023, Scope 1 emissions: 50,000 tCO2e"
2. Add verification: "Verified annually by [auditor] per ISO 14064"

Reference: LMA Sustainability-Linked Loan Principles (March 2025)
```

---

### Day 14: ESG Integration

- [ ] Connect SLL parser to main pipeline
- [ ] Add ESG analysis to MCP tool
- [ ] Test with 3 SLL facility agreements
- [ ] Fix integration issues

---

## WEEK 3: POLISH & DEMO

### Day 15-16: Output Formatting

- [ ] Create professional report layout
- [ ] Add side-by-side comparison view
- [ ] Implement severity color coding
- [ ] Add case law citation formatting
- [ ] Create summary statistics

**Report Sections:**
1. Executive Summary (template version, deviation count, critical issues)
2. Template Analysis (matched template, confidence)
3. Deviation List (by severity)
4. Critical Issues (with citations + fixes)
5. ESG Compliance (if SLL)

---

### Day 17-18: Demo Contracts

- [ ] Find/create Demo Contract A (LIBOR + circular definition)
- [ ] Find/create Demo Contract B (SLL with greenwashing)
- [ ] Pre-cache analysis results
- [ ] Document expected outputs in cheat sheet

**Demo Contract A Requirements:**
- Contains LIBOR reference (Section 4-6)
- Contains circular MAC definition
- At least one missing cross-reference
- 50-100 pages

**Demo Contract B Requirements:**
- Sustainability-linked loan structure
- Vague ESG KPI ("improve sustainability")
- Missing baseline
- No third-party verification clause
- 30-50 pages

---

### Day 19-20: Demo Preparation

- [ ] Write 5-minute script word-for-word
- [ ] Practice timing (aim for 4:30 to allow buffer)
- [ ] Prepare talking points for each screen
- [ ] Record backup video
- [ ] Test on fresh machine

**Demo Flow:**
```
0:00 - 0:30  Hook (problem statement)
0:30 - 2:30  Contract Intelligence demo
2:30 - 4:00  ESG Intelligence demo
4:00 - 5:00  Close (vision + ask)
```

---

### Day 21: Final Submission

- [ ] Final testing (3 complete runs)
- [ ] README updated with clear instructions
- [ ] Video recorded and uploaded
- [ ] Devpost submission completed
- [ ] Backup copy saved

---

## FALLBACK PLAN

If behind schedule, cut in this order:

| Priority | Feature | Fallback |
|----------|---------|----------|
| P0 | Template Fingerprinting | KEEP - Core differentiator |
| P0 | Deviation Detection | KEEP - Core value |
| P0 | LIBOR Scanner | KEEP - Regulatory urgency |
| P1 | ESG Module | CUT if needed - Demo Contract Intelligence only |
| P1 | Output Formatting | SIMPLIFY - CLI output acceptable |
| P2 | Multiple demo contracts | ONE contract is enough |

**Minimum Viable Demo:**
```
Upload PDF → Identify template → Show 3 deviations → Flag LIBOR issue
```

This is enough to win if executed well.

---

## TECHNICAL DEPENDENCIES

### Already Built (Reusable)
- [x] MCP server skeleton (`src/server.ts`)
- [x] PDF parser (`src/parser.ts`)
- [x] Clause extraction with regex
- [x] Type definitions (`src/types.ts`)
- [x] Canonical cases data (`data/canonical-cases.json`)

### Need to Build
- [ ] `src/template-matcher.ts` - Template fingerprinting
- [ ] `src/deviation-detector.ts` - Deviation detection
- [ ] `src/libor-scanner.ts` - LIBOR/RFR scanning
- [ ] `src/sll-parser.ts` - SLL clause extraction
- [ ] `src/greenwashing-detector.ts` - ESG compliance checks
- [ ] `src/report-generator.ts` - Output formatting

### Data Files Needed
- [ ] `data/lma-templates.json` - Template signatures
- [ ] `data/lma-standard-clauses.json` - Current LMA 2025 clauses
- [ ] `data/sll-principles.json` - SLL Principles checklist

---

## DAILY STANDUP TEMPLATE

Copy this for daily tracking:

```
Date: ____

Yesterday:
- [ ] What I completed

Today:
- [ ] What I'm working on

Blockers:
- [ ] Any issues

Notes:
-
```

---

## CONTACTS & RESOURCES

### Hackathon
- Devpost: https://lmaedgehackathon.devpost.com/
- Deadline: January 14, 2026
- Discord: [Devpost community]

### LMA Resources
- LMA Website: https://www.lma.eu.com/
- Document archive: 1,829 PDFs in `/lma-doc-list/`

### Key Docs
- Strategy: `/docs/PIVOT-v2-strategy.md`
- Tone Guide: `/docs/tone-guide.md`
- Case Law: `/docs/curated-cases.md`
- Demo Contracts: `/docs/demo-contracts.md`

---

**Let's build this.**
