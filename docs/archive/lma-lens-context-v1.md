# LMA Lens - Contract Intelligence for the Loan Market

**Last Updated:** 2025-12-23
**Status:** Ready for implementation
**Timeline:** LMA Edge Hackathon

---

## CORE POSITIONING

### The Problem
Regional banks and mid-market lenders use LMA documentation but lack the institutional knowledge of Tier 1 firms. They miss structural issues that sophisticated parties catch naturally.

### The Solution
**LMA Lens** - Contract intelligence that brings Tier 1 diligence to every loan.

### Value Propositions

**Primary:**
> "LMA Lens brings Tier 1 contract diligence to every loan—not just the billion-dollar ones."

**Technical Differentiator:**
> "LMA Lens doesn't just find what's broken—it knows which version of LMA your clause came from and whether that version is still market standard."

**For Judges:**
> "Contract intelligence for the loan market. Find structural issues before they become disputes—grounded in LMA best practices and English case law."

---

## TARGET USERS

### Primary: Regional Banks & Mid-Market Lenders (EMEA)
- Use LMA templates but lack Tier 1 expertise
- Have less institutional memory than global banks
- Can't afford Magic Circle firms for every deal
- **Pain:** Miss issues that cause disputes later

### Secondary: In-House Counsel (Corporates)
- Review loan docs but not their specialty
- Need second pair of eyes
- Time-pressured
- **Pain:** Uncertainty about document quality

### NOT Target: Magic Circle Law Firms
- Already have sophisticated review processes
- Not going to trust AI over associates
- Wrong market for hackathon prototype

---

## FEATURE SET (Prioritized)

### MUST HAVE (Week 1)

**1. Issue Detection (5 Types)**
| Issue Type | Detection Method | Case Law |
|------------|------------------|----------|
| Circular Definition | Term defined using itself | Scamell v. Ouston [1941] |
| Vague Terms | No objective criteria | Walford v. Miles [1992] |
| Outdated Reference | LIBOR, telex, fax | FCA LIBOR Cessation [2021] |
| Missing Cross-Reference | Non-existent section | Arnold v. Britton [2015] |
| Inconsistent Terminology | Same concept, different terms | Chartbrook v. Persimmon [2009] |

**2. LMA Template Comparison** (KEY DIFFERENTIATOR)
- Compare user clause against LMA standard
- Show specific deviations
- Flag non-standard language
- **Why it wins:** Shows deep LMA expertise

**3. Legal Grounding**
- Every finding cites case law
- 15 canonical cases in static JSON
- Gemini for analysis
- Professional, citable output

### NICE TO HAVE (Week 2)

**4. LMA Version Detection** (ADVANCED)
- Identify which LMA template version clause came from
- Flag deprecated language
- "This MAC clause uses 2017 LMA language that was updated in 2020"
- **Why it wins:** Nobody else does this

**5. Clause Comparison (Version Diff)**
- Upload two versions of same agreement
- Show what changed
- Flag if changes introduced issues

### CUT IF BEHIND

- Dispute scenarios (too complex, liability risk)
- Export functionality (demo doesn't need it)
- FastAPI quota system (simple rate limit is fine)

---

## TECHNICAL ARCHITECTURE

### Stack
```
PDF Upload → Parse → Detect Issues → Ground in Law → Format Output
     ↓           ↓          ↓              ↓              ↓
  pdf-parse   Gemini    AI-based     15 cases +      Professional
  + Gemini    extract   detection    Gemini search   artifact
```

### Data Sources
```
/data
├── canonical-cases.json      # 15 verified cases
├── lma-templates.json        # LMA standard clauses for comparison
├── lma-glossary.json         # Standard definitions
└── demo-cache.json           # Pre-computed demo results
```

### Key Decisions
- **Gemini primary** - No complex verification system
- **Static JSON** - No Firebase, no external dependencies
- **Pre-cached demo** - Reliability over flexibility
- **5 issue types** - Focused, not exhaustive

---

## LMA DOCUMENT STRATEGY

### Priority Documents (Download First)
1. `LMA_LSTA_Glossary_of_Terms` - All standard definitions
2. `LMA_Guide_to_Syndicated_Loans` - Foundation document
3. `LMA_Users_Guide_to_Recommended_Form_of_Primary_Documents` - Clause explanations
4. `LMA_Briefing_UK_Mid-Market_Trends` - Validation data
5. `Contractual_interpretation_Arnold_v_Britton` - Key case analysis

### LMA Version Timeline (Build This)
Track template versions to enable "version drift detection":
- LMA Investment Grade 2019
- LMA Investment Grade 2020 (LIBOR update)
- LMA Investment Grade 2021 (RFR transition)
- LMA Investment Grade 2023 (current)

See `lma-docs-categorized.md` for full prioritized list.

---

## TONE & OUTPUT

### Principles
1. **Concise** - 3-5 sentences max per issue
2. **Direct** - Lead with verdict, no hedging
3. **Grounded** - Every finding cites case law
4. **Professional** - No personality, no gimmicks
5. **Actionable** - Tell user what to fix

### Output Formula
```
[Verdict] + [Specific Problem] + [Legal Authority] + [Consequence/Fix]
```

### Example Output
```
This MAC clause is circular—"Material Adverse Effect" is defined
using itself. Courts void circular definitions as uncertain. See
Scamell v. Ouston [1941]. Replace with objective criteria.
```

### Forbidden
- "Potentially", "perhaps", "consider"
- Personality/character voice
- Humor in analysis text
- Emojis
- Hedging language

---

## DEMO STRATEGY

### 5-Minute Script

**[0:00-0:30] Hook**
"Regional banks use LMA templates but miss what Tier 1 firms catch. LMA Lens brings that expertise to every loan."

**[0:30-2:30] Core Demo**
- Upload contract
- Show issue detection (3-4 issues found)
- Expand one critical issue
- Show case law citation
- Show LMA template comparison: "Your clause deviates from LMA standard here"

**[2:30-4:00] Differentiator**
- "LMA Lens knows this is based on the 2019 LMA template"
- "This language was updated in 2021—you're using deprecated form"
- Show version drift detection

**[4:00-5:00] Close**
- "Find what opposing counsel will find—first"
- "Tier 1 diligence, accessible to everyone"
- Questions

### Demo Safety
- Pre-cache results for demo contracts
- Have backup video ready
- Test with 3 different PDFs before demo day

---

## VALIDATION EVIDENCE

### From LMA Docs (Desk Research)
1. **Mid-market is recognized segment** - LMA created dedicated briefing
2. **LIBOR is major pain** - 20+ transition docs = real need
3. **Documentation quality varies** - Multiple drafting guides exist
4. **Version tracking is manual** - Markup/comparison docs are common

### Key Insight
LMA created these documents because members asked for them. The existence of:
- `UK_Mid-Market_Trends` = mid-market is underserved
- `Drafting_Change.pdf` = documentation errors happen
- 20+ LIBOR docs = outdated references are real problem

**This is your validation.** You're solving problems LMA members have.

---

## IMPLEMENTATION PHASES

### Phase 1: Foundation
- [ ] MCP server setup
- [ ] PDF extraction (pdf-parse + Gemini)
- [ ] Static JSON data (15 cases, glossary)
- [ ] Issue detection (5 types)
- [ ] Basic output formatting

**Deliverable:** Upload PDF → Get issues with citations

### Phase 2: Intelligence
- [ ] LMA template comparison
- [ ] Professional artifact components
- [ ] Clause extraction improvements
- [ ] Demo contract pre-caching

**Deliverable:** Full analysis with LMA comparison

### Phase 3: Polish
- [ ] LMA version detection (if time)
- [ ] UI refinements
- [ ] Error handling
- [ ] Demo prep and backup

**Deliverable:** Demo-ready product

---

## SUCCESS METRICS

### For Demo
- [ ] Upload → Results in <20 seconds
- [ ] Every finding has case citation
- [ ] LMA comparison shows deviations
- [ ] Zero crashes on demo contracts
- [ ] Confident 5-minute presentation

### For Judges
- [ ] Clear market fit (mid-market lenders)
- [ ] LMA expertise demonstrated
- [ ] Professional output quality
- [ ] Legal credibility (real case law)
- [ ] Technical innovation (version detection)

---

## BRANDING

### Name: LMA Lens

### Taglines
- Primary: "Contract intelligence for the loan market"
- Technical: "Tier 1 diligence, accessible to everyone"
- Demo: "Find structural issues before they become disputes"

### NO:
- Personality/character
- "Roast" language
- Arabic branding disconnect
- Humor or gimmicks
- "Yakin?" signature

### YES:
- Professional tool positioning
- LMA expertise emphasis
- Legal credibility focus
- Clear, direct communication

---

## QUICK REFERENCE

### When Stuck, Ask:
1. Does this help mid-market lenders?
2. Does this show LMA expertise?
3. Is it legally grounded?
4. Would judges respect this?

### Cut Order (If Behind)
1. Dispute scenarios → CUT
2. Export functionality → CUT
3. Clause comparison → CUT
4. Version detection → CUT (but try to keep)
5. LMA comparison → KEEP (differentiator)
6. Issue detection → KEEP (core value)

### Key Documents
- `lma-docs-categorized.md` → Prioritized doc list
- `curated-cases.md` → 15 canonical cases
- `tone-guide.md` → Output standards
- `Disclaimers.md` → Legal disclaimers

---

## FINAL NOTE

You have:
- 2,211 LMA documents (real asset)
- Clear market positioning (mid-market)
- Focused feature set (5 issues + LMA comparison)
- Legal grounding (15 verified cases)
- Validation evidence (from LMA docs themselves)

**Now build the smallest thing that shows LMA expertise:**

```
Upload PDF → Extract clauses → Detect 3 issues → Show LMA deviation
```

That's the hackathon. Everything else is bonus.
