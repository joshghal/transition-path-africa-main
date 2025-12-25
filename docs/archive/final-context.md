# Yaqeen - Contract Stress-Testing & Dispute Risk Intelligence

**Last Updated:** 2025-12-23
**Status:** Ready for implementation
**Timeline:** Hackathon sprint (build with Claude Code)

---

## 🔄 FINAL ARCHITECTURE DECISIONS

### Key Changes:
1. ✅ **Simplified Grounding:** Gemini as primary source, static JSON for 15 canonical cases (no Firebase)
2. ✅ **No Badge System:** Removed confidence badges to avoid misleading users - show Gemini output directly
3. ✅ **Professional Terminology:** "Roast" → "Issue Analysis", "Exploit" → "Dispute Scenario"
4. ✅ **Strict Validation:** 3-5 sentences with rejection if >5, includes templates
5. ✅ **Dispute Scenarios:** Challenge-focused analysis (not "attack playbooks")
6. ✅ **English Law Only:** Focused scope with clear disclaimers
7. ✅ **15 Real Cases:** All canonical English law cases in static JSON
8. ✅ **7-8 Issue Types:** Expanded from 5 for completeness
9. ✅ **Pre-cached Demo:** Demo contracts pre-processed for reliability
10. ✅ **FastAPI Quota System:** Separate API with session-based quota (5 docs/session)

---

## SECTION 1: PRODUCT STRATEGY

### 1. Core Concept

**Product Name:** Yaqeen (Arabic: يقين = "certainty")

**Tagline:** "Your contract's second opinion."

**Optimized for:** LMA-standard syndicated loans

**What It Does:**
An AI that stress-tests contracts and identifies dispute risks before opposing counsel does. Every finding is grounded in English case law. Named after "certainty" because that's what you get—certainty about where your contract is vulnerable.

**NOT:**
- ❌ Clause analysis library
- ❌ Document automation
- ❌ Legal advice provider
- ❌ Generic contract review

**YES:**
- ✅ Dispute-focused stress-testing
- ✅ Post-execution risk intelligence
- ✅ Legally grounded analysis (English law citations)
- ✅ LMA template deviation detection
- ✅ Clause comparison (version diff)
- ✅ Challenge scenario generation

---

### 2. Scope & Limitations

**Hackathon Scope:**
- English Law credit agreements only
- LMA-style syndicated loans
- 7-8 issue types (comprehensive)
- 15 verified legal precedents (static JSON)
- 2 demo contracts (pre-cached for reliability)
- LMA template comparison feature
- FastAPI quota system (5 docs/session)
- Proof-of-concept prototype

**Explicit Out of Scope:**
- Multiple jurisdictions (English law only for v1)
- 50+ issue types (focus on top 5)
- Production-ready deployment
- Legal liability coverage
- Real-time precedent updates

**Production Migration Path:**
- Expand to NY, DE, Singapore law
- Add 40+ more issue types
- Continuous case law monitoring
- Add E&O insurance integration
- Multi-jurisdiction compliance

---

### 3. The 8 Issue Types

We focus on **8 structural contract issues** that cause real disputes:

#### **Category 1: Definitional Failures**
1. **Circular definitions** - term defined using itself
2. **Vague terms** - subjective language without objective criteria (e.g., "material", "reasonable")
3. **Undefined terms** - terms used but never defined in the agreement

#### **Category 2: Outdated References**
4. **Outdated benchmarks** - discontinued rates (LIBOR), obsolete methods (telex, fax)

#### **Category 3: Document Consistency**
5. **Missing cross-references** - refers to non-existent sections/schedules
6. **Inconsistent terminology** - same concept, different terms throughout
7. **Contradictory provisions** - clauses that conflict with each other

#### **Category 4: LMA Deviation**
8. **LMA template deviation** - clauses that deviate from LMA standard form (risk flag)

#### **Why These Eight?**

✓ **High Frequency:** Common in complex credit agreements
✓ **Objectively Detectable:** AI can identify reliably
✓ **Immediately Actionable:** Clear fixes exist
✓ **Dispute-Prone:** Each has caused real litigation
✓ **High Impact:** Can render clauses unenforceable

#### **What We Don't Cover (v1):**
- Substantive legal analysis (requires licensed attorneys)
- Jurisdiction-specific statutory compliance
- Financial modeling or calculation verification
- Tax, insolvency, or regulatory requirement analysis
- Contradictory covenants (complex legal reasoning)
- Calculation errors in financial formulas

---

### 4. Legal Scope & Approach

**Primary Analysis Framework:** English common law principles of contract interpretation (the governing law for LMA-standard syndicated loans)

**Core Methodology:**
We identify structural contract issues using established legal doctrines that courts apply when interpreting ambiguous or defective provisions:

1. **Void for Uncertainty Doctrine**
   - Circular definitions unenforceable (Scamell v. Ouston [1941])
   - Vague terms without objective criteria fail (Walford v. Miles [1992])

2. **Contra Proferentem Rule**
   - Ambiguities construed against drafter (Arnold v. Britton [2015])
   - Missing references create fatal uncertainty

3. **Regulatory Compliance**
   - Outdated statutory references void provisions
   - Benchmark transition requirements (FCA Guidance 2021)

**Why English Law?**
LMA documents are predominantly governed by English law. We cite English precedent specifically because:
✓ LMA standard documentation governed by English law  
✓ England & Wales law leads in syndicated loan interpretation  
✓ Hackathon scope limitation (expandable to NY, DE, Singapore)  

**What This Means:**
✓ Strong legal grounding (real case law, verified precedents)  
✓ Honest scope (English law focus, clear limitations)  
✓ Professional disclaimers (everywhere, prominent)  
✓ Expansion path (add other jurisdictions in production)  

---

### 5. Key Features

#### **Feature 1: Issue Analysis Mode** (CORE - MUST HAVE)
Rigorous legal critique with grounded citations

**Characteristics:**
- Identifies 8 structural issue types
- Uses concise, professional language (3-5 sentences)
- Points out copy-paste errors, logical failures
- Every finding backed by case law or statutory authority
- Professional tone throughout (no gimmicks)

**Analysis Structure (Strict):**

```
[Opening 1-2 sentences]: Verdict + Problem (combined)
[Authority 1 sentence]: Legal basis with citation
[Action 1-2 sentences]: Consequence + Fix

Total: 3-5 sentences (REJECT if >5)
```

**Templates by Issue Type:**

```typescript
circular_definition: 
"This definition is circular—'{term}' is defined using itself. 
Courts void circular definitions as uncertain (Scamell v. Ouston [1941]). 
Without independent terms, the clause is unenforceable. Replace with 
objective criteria: {suggested_fix}."

vague_mac:
"This MAC clause uses vague terms ('{term}') without objective criteria. 
Courts require measurable standards (Walford v. Miles [1992]). 
Risk: clause may be void for uncertainty. Add quantitative thresholds: 
{metrics}."

outdated_reference:
"Reference to {reference} is legally obsolete—discontinued in {year}. 
Per {guidance}, this provision is now unenforceable. Replace with 
current alternative: {alternative}."

missing_cross_reference:
"Section {section} references non-existent {item}. Missing 
cross-references create fatal ambiguity (Arnold v. Britton [2015]). 
Either add the missing {item} or remove the reference."

inconsistent_terminology:
"Inconsistent terminology: '{term1}' in Section {A}, '{term2}' in 
Section {B}. Ambiguous terms construed against drafter (Chartbrook 
[2009]). Use one defined term consistently: '{preferred}'."
```

**Validation (Strict):**
- Maximum 5 sentences → REJECT if exceeded
- Minimum 3 sentences → REJECT if too short
- Must include case citation → REJECT if missing
- No forbidden words ("potentially", "perhaps", "consider")

#### **Feature 2: LMA Template Comparison** (DIFFERENTIATOR)
Compare user's contract against LMA standard forms

**How It Works:**
```
User's MAC Clause  vs  LMA Standard MAC Clause
        ↓                      ↓
    Deviation Detection
        ↓
"Your MAC clause deviates from LMA template in 3 ways:
 1. Missing carve-out for general economic conditions
 2. No quantitative threshold defined
 3. Uses 'material' without definition"
```

**Value:** Shows exactly WHERE and HOW the contract differs from industry standard.

#### **Feature 3: Clause Comparison** (VERSION DIFF)
Compare two versions of the same agreement

**Use Case:**
- Upload v1 (original) and v2 (amended)
- Show what changed
- Flag if changes introduced new issues

**Output:**
```
Changes detected: 12 clauses modified
⚠️ 3 changes introduced new issues:
  - Section 4.3: LIBOR reference added (outdated)
  - Section 7.1: Circular definition introduced
  - Section 9.2: Cross-reference now points to deleted section
```

#### **Feature 4: Dispute Scenario Analysis** (CHALLENGE MODE)
Shows how clauses could be challenged in litigation

**Purpose:** Help users understand how a clause might be challenged in litigation, based on case law precedent.

**Output Format:**

```markdown
DISPUTE RISK ASSESSMENT

ISSUE: {issue_type}
SECTION: {section_reference}
RISK LEVEL: {CRITICAL|HIGH|MEDIUM}

═══════════════════════════════════════

CHALLENGE BASIS:
• Legal uncertainty: {specific_ambiguity}
• Enforceability risk: {court_interpretation}
• Precedent: {case_law_basis}

HOW THIS COULD BE CHALLENGED:

Scenario 1: {party} Challenges Provision
→ Legal Argument: {what_opposing_counsel_would_argue}
→ Likely Outcome: {court_ruling_based_on_precedent}
→ Business Impact: {consequence}
→ Supporting Case: {case_citation}

Scenario 2: {triggering_event}
→ Ambiguity: {what_remains_unclear}
→ Dispute Risk: {why_parties_might_disagree}
→ Impact: {delay_cost_uncertainty}

═══════════════════════════════════════

DEFENSIVE MEASURES:
✓ {specific_fix_1}
✓ {specific_fix_2}

RECOMMENDED LANGUAGE:
{precedent_based_clause}

SOURCE: {case_or_guidance}
```

**Demo Access:**
- Dispute scenarios require demo password for full access
- Public version shows summary only
- Prevents misuse while demonstrating capability

**Disclaimer:**
```
⚠️ FOR DEFENSIVE ANALYSIS ONLY

This dispute risk assessment shows how opposing counsel might
challenge this provision. Use this to strengthen your position
before signing.
```

---

### 6. Voice & Personality

**Philosophy:** Critique, not hypocrisy. Concise, direct, professional.

**The Five Principles:**

1. **Concise** - 3-5 sentences, every word earns its place
2. **On Point** - Address specific legal issue only, no tangents
3. **Direct** - Lead with verdict, no hedging
4. **Honest** - Don't sugarcoat, admit uncertainty when appropriate
5. **Professional** - Cite sources, critique work not people

**Formula:**
```
[Verdict + Problem] + [Legal Authority] + [Consequence + Fix]
```

**Forbidden Words:**
- "Potentially", "Perhaps", "Consider", "May wish to"
- "Optimization opportunity", "Enhancement potential"
- Any corporate euphemisms

**Required Elements:**
- Case law or statutory citation (always)
- Specific clause/section reference (always)
- Clear consequence or fix (always)

---

## SECTION 2: TECHNICAL ARCHITECTURE

### 1. Simplified Legal Grounding (Gemini Primary, Static JSON Backup)

**Architecture Decision:**
- Gemini is the primary source of truth for legal analysis
- 15 canonical cases stored in static JSON (not Firebase)
- No badge system - show Gemini's output directly
- Optional: Flag citations if they match our known 15 cases

**Flow:**

```
Issue Detected
    ↓
Query Gemini with Grounding
    ↓
Get Gemini's analysis + citations
    ↓
(Optional) Check if citation matches our 15 cases
    ↓
Return analysis with citations
```

**Why This Works:**
- ✅ Simpler (Gemini handles grounding)
- ✅ No fake confidence (we don't pretend to verify what we can't)
- ✅ Static JSON = no Firebase dependency, no network calls for case lookup
- ✅ Demo-safe (pre-cache results for reliability)

**Implementation:**

```typescript
// Static JSON - loaded at startup
import CANONICAL_CASES from './data/canonical-cases.json';

async function groundIssue(issue: Issue): Promise<GroundedIssue> {
  // Gemini is primary source
  const result = await searchLegalPrecedent(
    `English law case: "${issue.type}" contract enforceability`
  );

  // Extract citations from Gemini response
  const citations = extractCitations(result);

  // Optional: Check if we recognize any citations (bonus, not required)
  const enhancedCitations = citations.map(cite => ({
    ...cite,
    verified: isKnownCase(cite) // true if matches our 15 cases
  }));

  return {
    ...issue,
    answer: result.answer,
    citations: enhancedCitations,
    legalBasis: result.answer
  };
}

// Key Terms + Year matching (simple, reliable)
function isKnownCase(citation: { title: string; year?: number }): boolean {
  if (!citation.year) return false;

  return CANONICAL_CASES.some(known => {
    // Must have the year
    if (known.year !== citation.year) return false;

    // Must have at least one party name
    const partyNames = known.short_name.toLowerCase().split(/\s+v\.?\s+/);
    const citeLower = citation.title.toLowerCase();

    return partyNames.some(name =>
      name.length > 3 && citeLower.includes(name)
    );
  });
}
```

**Demo Safety - Pre-cached Results:**

```typescript
// demo-cache.json - Pre-computed for demo contracts
{
  "demo_contract_1_hash": {
    "filename": "sample_lma_2019.pdf",
    "preComputed": {
      "issues": [...],
      "citations": [...],
      "analysis": [...]
    }
  }
}

// In production: Check cache first
async function analyzeContract(pdf: Buffer) {
  const hash = crypto.createHash('md5').update(pdf).digest('hex');

  // Demo safety: Use cached results if available
  if (DEMO_CACHE[hash]) {
    return { ...DEMO_CACHE[hash], fromCache: true };
  }

  // Live analysis for new documents
  return await performLiveAnalysis(pdf);
}
```

---

### 2. PDF Parsing Strategy

**Dual Extraction + Synthesis:**

```
PDF File
    ↓
PARALLEL:
├─ pdf-parse → raw text
└─ Gemini → structured extraction
    ↓
Gemini Synthesis
    ↓
Clean JSON: [{section, text, type}]
```

**Implementation remains same as before** (no changes needed here)

---

### 3. Issue Detection (AI-Based)

**No regex, let Gemini handle all logic:**

```typescript
async function detectIssues(clauses: Clause[]): Promise<Issue[]> {
  const issues: Issue[] = [];
  
  for (const clause of clauses) {
    const prompt = `Analyze for these 8 issues ONLY:
1. Circular Definition - term defined using itself
2. Vague Terms - no objective criteria (e.g., "material", "reasonable")
3. Undefined Terms - terms used but never defined
4. Outdated Reference - LIBOR, telex, fax
5. Missing Cross-Reference - refers to non-existent section
6. Inconsistent Terminology - same concept, different terms
7. Contradictory Provisions - clauses that conflict
8. LMA Deviation - differs from LMA standard template

Clause: "${clause.text}"
Section: ${clause.section}

RESPOND ONLY JSON:
{
  "issue_type": "circular_definition" | "vague_terms" | "undefined_terms" | "outdated_reference" | "missing_cross_reference" | "inconsistent_terminology" | "contradictory_provisions" | "lma_deviation" | "none",
  "confidence": "high" | "medium" | "low",
  "explanation": "brief reason"
}`;

    const result = await gemini.generateContent(prompt);
    const parsed = JSON.parse(result.text());
    
    if (parsed.issue_type !== 'none' && parsed.confidence === 'high') {
      issues.push(createIssue(parsed.issue_type, clause));
    }
  }
  
  return issues;
}
```

---

### 4. Data Storage (Static JSON)

**No Firebase.** Use static JSON files loaded at startup.

**File Structure:**

```
/data
├── canonical-cases.json      # 15 verified cases
├── regulatory-guidance.json  # 3 regulatory authorities
├── lma-templates.json        # LMA standard clauses for comparison
└── demo-cache.json           # Pre-computed demo results
```

**TypeScript Interfaces:**

```typescript
// canonical-cases.json structure
interface CaseLaw {
  id: string;
  canonical_citation: string;
  short_name: string;
  year: number;
  jurisdiction: 'UK';
  court_level: 'SUPREME' | 'APPELLATE' | 'TRIAL';
  authority_tier: 1 | 2 | 3; // 1=highest
  issue_types: string[];
  key_holding: string;
  url: string;
}

// Load at startup (zero runtime cost)
import CANONICAL_CASES from './data/canonical-cases.json';
import LMA_TEMPLATES from './data/lma-templates.json';
```

**See `curated-cases.md` for complete 15 cases + 3 guidances**

---

### 5. FastAPI Quota System (Separate Service)

**Purpose:** Rate limiting and session management for API access.

**Architecture:**
```
User → FastAPI (quota check) → MCP Server (analysis) → Gemini
                ↓
        Session DB (Redis/SQLite)
```

**FastAPI Implementation:**

```python
# api/main.py
from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
import secrets
import hashlib

app = FastAPI()

# In-memory session store (use Redis in production)
sessions: dict[str, dict] = {}

class SessionCreate(BaseModel):
    # Optional: email for tracking
    email: str | None = None

class AnalyzeRequest(BaseModel):
    session_key: str
    pdf_hash: str  # MD5 hash of PDF

@app.post("/session/create")
def create_session(data: SessionCreate):
    """Create new session with 5 document quota."""
    session_key = secrets.token_urlsafe(32)
    sessions[session_key] = {
        "quota_remaining": 5,
        "results_cache": {},  # hash -> result
        "created_at": datetime.now().isoformat()
    }
    return {"session_key": session_key, "quota": 5}

@app.post("/analyze")
def analyze_document(request: AnalyzeRequest):
    """Analyze document, deducting quota."""
    session = sessions.get(request.session_key)

    if not session:
        raise HTTPException(401, "Invalid session key")

    # Check cache first (free, no quota)
    if request.pdf_hash in session["results_cache"]:
        return {
            "result": session["results_cache"][request.pdf_hash],
            "from_cache": True,
            "quota_remaining": session["quota_remaining"]
        }

    # Check quota
    if session["quota_remaining"] <= 0:
        raise HTTPException(429, "Quota exceeded. Maximum 5 documents per session.")

    # Perform analysis (calls MCP server)
    result = perform_analysis(request.pdf_hash)

    # Deduct quota and cache result
    session["quota_remaining"] -= 1
    session["results_cache"][request.pdf_hash] = result

    return {
        "result": result,
        "from_cache": False,
        "quota_remaining": session["quota_remaining"]
    }

@app.get("/session/{session_key}/status")
def get_session_status(session_key: str):
    """Check remaining quota."""
    session = sessions.get(session_key)
    if not session:
        raise HTTPException(404, "Session not found")
    return {"quota_remaining": session["quota_remaining"]}
```

**Deployment:** Deploy FastAPI separately (e.g., Railway, Render, or same server on different port).

---

## SECTION 3: USER EXPERIENCE

### 1. Interface: Hybrid Chat + Artifacts

```
┌──────────────────────────────────────────────────┐
│  [Left 40%: Chat]  │  [Right 60%: Artifact]    │
├────────────────────┼───────────────────────────┤
│ Conversational     │  Professional             │
│ Direct messages    │  Risk Assessment          │
│ Professional       │  Issue cards (collapsed)  │
│                    │  Citations + sources      │
└────────────────────┴───────────────────────────┘
```

**Why Hybrid:**
- Chat = personality + progressive disclosure
- Artifacts = professional deliverables
- Both = differentiation from pure chat/dashboard tools

---

### 2. Issue Card States

**Collapsed (Default):**
```
┌─ 🔴 CRITICAL #1 ────────────────────────────┐
│ Circular Definition - Section 1.1          │
│                                             │
│ "Material Adverse Effect" is defined using │
│ itself. Courts void circular definitions.  │
│ See Scamell [1941] ✓ Canonical             │
│                                             │
│ [▶ Show Details] [⚡ Vulnerability Report]  │
└─────────────────────────────────────────────┘
```

**Expanded:**
```
┌─ 🔴 CRITICAL #1 ────────────────────────────┐
│ Circular Definition - Section 1.1          │
│                                             │
│ [Full roast 3-5 sentences]                 │
│                                             │
│ ▼ AFFECTED CLAUSE:                         │
│ Section 1.1 - Definitions                  │
│ [Full clause text]                         │
│                                             │
│ ▼ LEGAL BASIS:                             │
│ [Detailed explanation]                     │
│                                             │
│ ▼ SOURCES:                                 │
│ • Scamell v. Ouston [1941] [LINK]         │
│   ✓ Canonical                              │
│ • May & Butcher [1934] [LINK]             │
│   ✓ Canonical                              │
│                                             │
│ [▲ Hide] [⚡ Vulnerability Report]         │
└─────────────────────────────────────────────┘
```

---

### 3. Disclaimers (Prominent & Reusable)

**Locations:**
1. Top of every artifact (yellow box)
2. Before vulnerability reports (red box)
3. In exports (footer)
4. Next to confidence badges (tooltips)

**See `Disclaimers.tsx` for all components**

---

## SECTION 4: IMPLEMENTATION TIMELINE

### Week 1: Foundation (Days 1-7)

**Goal:** Working prototype with legal grounding

**Days 1-2:** MCP + Firebase + Seed Data
- Set up project, Firebase, MCP server
- Seed 15 canonical cases + 3 guidances
- ✅ **CHECKPOINT:** Firebase has 18 documents, all queryable

**Day 3:** Gemini Integration
- Connect Gemini API with grounding enabled
- Test case law searches
- ✅ **CHECKPOINT:** Gemini returns citations

**Day 4:** Simplified Grounding Engine
- Implement verified anchor approach
- Build canonical case matching
- Add confidence badge logic
- ✅ **CHECKPOINT:** Citations flagged correctly (Canonical/Recent/Established)

**Day 5:** Dual PDF Extraction
- pdf-parse + Gemini synthesis
- Extract clauses with sections
- ✅ **CHECKPOINT:** Parse real LMA doc successfully

**Day 6:** AI-Based Issue Detection
- Build Gemini-powered detection (5 types)
- Test with sample clauses
- ✅ **CHECKPOINT:** Detects all 5 issue types accurately

**Day 7:** End-to-End Integration
- Connect all components
- Test: Upload → Issues with citations
- ✅ **CHECKPOINT:** Full flow works, <20 seconds

**Week 1 Deliverable:** Upload PDF → Get grounded issues with confidence badges

---

### Week 2: Intelligence (Days 8-14)

**Goal:** Professional roast reports with validated output

**Days 8-9:** Roast Generator + Validation
- Implement 5 templates
- Add strict validation (reject >5 sentences)
- Test quality across all issue types
- ✅ **CHECKPOINT:** All roasts pass validation, have citations

**Days 10-11:** React Artifact Components
- Build RoastReport component
- Add confidence badges to UI
- Implement collapsible issue cards
- ✅ **CHECKPOINT:** Artifact displays correctly with badges

**Days 12-13:** Chat + Artifact Integration
- Connect backend to frontend
- Add loading states with messages
- Test full user flow
- ✅ **CHECKPOINT:** Chat → Artifact → Export works

**Day 14:** Testing + Optimization
- Test with 3 different contracts
- Performance tuning (caching, parallel)
- Fix bugs
- ✅ **CHECKPOINT:** No crashes, results <15 seconds

**Week 2 Deliverable:** Professional roast reports with confidence badges

---

### Week 3: Polish (Days 15-21)

**Goal:** Demo-ready product

**Days 15-16:** Vulnerability Reports (CONDITIONAL)
- **Decision point:** Are roasts perfect?
  - YES → Build safe vulnerability reports
  - NO → Skip, focus on roasts
- If built: Add demo authentication
- ✅ **CHECKPOINT:** Feature works OR confirmed skipped

**Days 17-18:** UI Polish + Export
- Smooth animations
- Export (JSON + Markdown)
- Final disclaimer placement
- ✅ **CHECKPOINT:** UI feels professional

**Days 19-20:** Demo Preparation
- Select 2 contracts
- Write 5-minute script
- Record backup video
- Practice 5+ times
- ✅ **CHECKPOINT:** Confident demo, backup ready

**Day 21:** Final Testing + Contingencies
- Stress test everything
- Cache demo results
- Prepare backup plans
- ✅ **CHECKPOINT:** Ready to win

**Week 3 Deliverable:** Demo-ready product with backup plans

---

## SECTION 5: DEMO STRATEGY

### 5-Minute Demo Script

**[0:00-0:30] Hook**
"This is Yaqeen—your contract's nightmare. LMA documents are used globally, but nobody tests if they actually work under pressure. Yaqeen does."

**[0:30-2:00] Roast Demo**
- Upload Contract A
- Show loading messages
- Artifact appears with Risk Assessment
- Expand critical issue
- **Highlight confidence badge:** "See this? Canonical—verified Supreme Court precedent"
- Click citation link

**[2:00-2:30] Confidence System**
"Every roast is grounded in real case law. But not all citations are equal, so we show you the difference. 'Canonical' means verified foundational precedent. 'Recent' means emerging case law. You always know the strength of the authority we're citing."

**[2:30-3:30] Vulnerability Report (if built)**
- Click "Vulnerability Report"
- Show safe risk analysis
- Emphasize defensive use
- Show legal grounding

**[3:30-4:30] Technical Reveal**
"How does this work? We use Gemini's grounding with verified anchor checking. When Gemini cites one of our 15 canonical cases, we flag it. You get both currency AND credibility."

**[4:30-5:00] Close**
"LMA standardizes how loans are written. Yaqeen reveals how those clauses break under pressure, backed by verified precedent. That's adversarial intelligence."

---

## SECTION 6: SUCCESS METRICS

**For Demo:**
- [ ] Upload → Results in <20 seconds
- [ ] Every roast has 2-3 citations with badges
- [ ] Professional tone throughout
- [ ] Zero crashes
- [ ] Confident 5-minute presentation

**For Judges:**
- [ ] Legal credibility (verified precedents)
- [ ] Innovation (confidence badge system)
- [ ] Market fit (LMA category)
- [ ] Professional execution
- [ ] Clear differentiation

---

## APPENDICES

**Supporting Documents:**
- `curated-cases.md` - 15 real cases + 3 guidances (complete)
- `demo-contracts.md` - Where to find test contracts
- `Disclaimers.tsx` - Reusable components
- `implementation-steps.md` - Updated with checkpoints
- `tone-guide.md` - Updated roast formula
- `week-1-foundation.md` - Days 1-7 with checkpoints
- `week-2-intelligence.md` - Days 8-14 with checkpoints
- `week-3-polish.md` - Days 15-21 with checkpoints

---

**Final Note:**

This is a hackathon proof-of-concept with:
- ✅ Simplified but effective grounding
- ✅ Transparent source quality (confidence badges)
- ✅ Legally credible (15 verified cases)
- ✅ Professionally executed (strict validation)
- ✅ Honest about limitations (English law, 5 types)

**Core strengths:**
- Verified anchor approach (novel + defensible)
- Confidence transparency (user sees quality)
- Professional tone (no gimmicks)
- Legal grounding (every claim cited)
- Clear scope (honest limitations)

**Now go build it.** 🚀