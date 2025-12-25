# Demo Contracts for LMA Lens

**Purpose:** Two test contracts for hackathon demonstration  
**Source:** Publicly available credit agreements  
**Scope:** LMA-style or similar syndicated loan documents

---

## HOW TO OBTAIN DEMO CONTRACTS

### Option 1: LMA Public Documents (Recommended)

**LMA Website:**
- Visit: https://www.lma.eu.com/
- Navigate to: Documents → Leveraged → Investment Grade
- Look for: Sample facility agreements or templates
- Note: May require free registration

**Direct approach:**
- Search: "LMA sample facility agreement filetype:pdf"
- Look for publicly posted templates or guidance documents

---

### Option 2: SEC EDGAR Filings (Easiest Access)

**Why SEC filings work:**
- Public companies must file material contracts
- Many use LMA-style terms (especially European issuers)
- Freely accessible, no registration needed
- Real contracts = realistic issues

**How to find:**

1. **Go to SEC EDGAR:** https://www.sec.gov/edgar/searchedgar/companysearch.html

2. **Search for companies with European credit facilities:**
   - Glencore plc
   - Siemens AG
   - ArcelorMittal
   - Any European company with US listing

3. **Filter by exhibit type:**
   - Look for Form 8-K or 10-K filings
   - Find exhibits labeled: "Credit Agreement", "Facility Agreement", "Loan Agreement"

4. **Example direct links:**
   - Glencore: Search "Glencore credit agreement"
   - Look for Exhibit 10.x attachments

---

### Option 3: Google Scholar / University Resources

**Search queries:**
- "sample syndicated loan agreement filetype:pdf"
- "LMA credit facility agreement template filetype:pdf"
- "leveraged finance credit agreement example filetype:pdf"

**University law libraries often post:**
- Sample agreements for teaching
- Redacted real deals
- Template libraries

---

## DEMO CONTRACT A: "Multi-Issue Example"

**Ideal characteristics:**
- 50-100 pages
- Multiple clear issues across severity levels
- Standard LMA structure (definitions, covenants, representations)

**Target issues to find:**
1. ✅ **Circular definition in Definitions section** (e.g., MAC clause)
2. ✅ **Outdated LIBOR reference** (very common in pre-2021 agreements)
3. ✅ **Vague financial covenant** (e.g., "reasonable efforts", "material")
4. ✅ **Missing cross-reference** (refers to Schedule X that doesn't exist)
5. ✅ **Inconsistent terminology** (EBITDA vs Adjusted EBITDA)

**Demo script use:**
- Upload first (main demo)
- Show full issue report with all severity levels
- Expand critical issue (circular definition)
- Generate exploit on LIBOR reference
- Show citation links working

**Where to find:**
- Look for pre-2020 credit agreements (likely to have LIBOR)
- European issuer = more likely LMA-based
- Large syndicated facilities = more complex = more issues

---

## DEMO CONTRACT B: "Clean with 1-2 Critical"

**Ideal characteristics:**
- 30-50 pages (shorter)
- Mostly clean
- 1-2 critical but non-obvious issues

**Target issue:**
- One subtle circular definition buried in definitions
- OR one critical missing cross-reference that's easy to miss

**Demo script use:**
- "Let's try a cleaner contract"
- Shows LMA Lens finds the non-obvious issue
- Demonstrates sophistication (not just surface-level)
- Proves it doesn't generate false positives on clean clauses

**Where to find:**
- More recent agreements (post-2021)
- Smaller facilities (less complexity = fewer issues)
- Look for amended agreements (amendments often introduce inconsistencies)

---

## SPECIFIC SEARCH STRATEGIES

### Strategy 1: Target Known Issuers

**Companies likely to have public LMA-style agreements:**

```
SEC EDGAR searches:
1. "Glencore" + "Credit Agreement" + "Exhibit"
2. "ArcelorMittal" + "Facility Agreement"
3. "Trafigura" + "Revolving Credit"
4. "Siemens" + "Syndicated Loan"
```

### Strategy 2: Date-Based Filtering

**For LIBOR issues (guaranteed find):**
- Filter SEC filings: 2017-2020
- Any credit agreement from this period likely references LIBOR
- Instant critical issue for demo

### Strategy 3: Use EDGAR's Advanced Search

```
1. Go to: https://www.sec.gov/cgi-bin/browse-edgar
2. Search: CIK or company name
3. Filter by: Form Type = "8-K" or "10-K"
4. Look for: Exhibits with "credit" or "facility" in description
5. Download PDF directly
```

---

## FALLBACK: CREATE SYNTHETIC DEMO CONTRACT

**If you can't find suitable public contracts:**

### Use Claude to Generate

Prompt Claude:
```
Generate a realistic LMA-style credit agreement (30 pages) with:
- Standard definitions section
- Financial covenants
- Representations and warranties
- Events of default

Intentionally include these issues:
1. Circular definition of "Material Adverse Effect"
2. LIBOR reference in interest calculation
3. Vague "reasonable efforts" covenant
4. Missing cross-reference to "Schedule D"
5. Inconsistent use of "EBITDA" vs "Adjusted EBITDA"

Make it look professional and realistic.
```

**Benefits:**
- ✅ Guaranteed to have exact issues you want
- ✅ Controlled demo environment
- ✅ No copyright concerns

**Risks:**
- ⚠️ Less credible if judges question authenticity
- ⚠️ Need to disclose it's synthetic

**If using synthetic:**
Add prominent note:
> "Demo contract generated for hackathon purposes. Based on LMA standard forms but not an actual executed agreement."

---

## PRE-DEMO TESTING CHECKLIST

Before hackathon, verify:

**For each demo contract:**
- [ ] PDF uploads successfully
- [ ] Parsing extracts all major sections
- [ ] LMA Lens finds expected issues
- [ ] Each issue has valid citations
- [ ] Analyses pass tone validation
- [ ] Exploit generation works (if implemented)
- [ ] Loading completes in < 20 seconds
- [ ] No crashes or errors

**Test 10+ times on same contracts:**
- Ensures consistency
- Catches intermittent bugs
- Builds confidence
- You'll memorize the flow

---

## DEMO CONTRACT PREPARATION WORKFLOW

### Week 1 (Days 1-7):
- No contracts needed yet
- Focus on infrastructure

### Week 2 (Days 8-10):
- **Day 8:** Start searching for contracts
- **Day 9:** Download 3-5 candidates
- **Day 10:** Test each with current parser

### Week 2 (Days 11-14):
- **Day 11:** Select final 2 contracts
- **Day 12:** Document expected issues in each
- **Day 13:** Test full analysis pipeline
- **Day 14:** Create cheat sheet for demo

### Week 3:
- **Days 15-18:** Continue testing with every code change
- **Days 19-20:** Practice demo with selected contracts
- **Day 21:** Final confirmation, backup PDFs ready

---

## DEMO CHEAT SHEET TEMPLATE

Create this for each contract:

```markdown
# Contract A Cheat Sheet

**File:** glencore_credit_2019.pdf
**Pages:** 87
**Uploaded:** 5 seconds
**Analysis time:** 12 seconds

**Expected Results:**
├─ CRITICAL (2)
│  ├─ Circular definition: Section 1.1 "MAC"
│  └─ Outdated reference: Section 4.3 "LIBOR"
├─ HIGH (3)
│  ├─ Vague covenant: Section 6.2 "reasonable efforts"
│  ├─ Missing definition: Section 7.1 "Change of Control"
│  └─ Vague MAC: Section 8.4
└─ MEDIUM (4)
   └─ [etc.]

**Demo talking points:**
1. "This is a real credit agreement from 2019"
2. "Found 9 issues in 12 seconds"
3. "Look at this circular definition..." [expand]
4. "Now let me show you how to exploit it..." [click exploit]

**Backup plan if this contract fails:**
- Have Contract B ready
- Know exactly why Contract A might fail
- Pre-cached results as JSON
```

---

## LINKS TO TRY

**Direct SEC examples (may change):**
- https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001140737&type=8-K&dateb=&owner=exclude&count=100
  (Glencore filings - look for credit agreement exhibits)

**LMA Resources:**
- https://www.lma.eu.com/documents-guidelines/documents
  (Requires free registration)

**Alternative sources:**
- Practical Law (if you have access)
- Your university law library
- Legal forms databases

**Google searches that work:**
- "syndicated loan agreement sample filetype:pdf"
- "LMA facility agreement template filetype:pdf"
- "credit agreement exhibit 10 filetype:pdf site:sec.gov"

---

## FINAL NOTES

**Time estimate to find contracts:** 2-4 hours
- 1 hour: Search and download candidates
- 1 hour: Review each for suitable issues
- 1 hour: Test with current parser
- 1 hour: Document expected results

**Best days to do this:** Week 2, Days 8-11

**Pro tip:** Find contracts during Week 2 while building artifacts. By Day 14, you should have 2 tested contracts ready.

**Remember:** The contracts are just props for the demo. What matters is:
- ✅ LMA Lens works reliably on them
- ✅ They demonstrate the value proposition
- ✅ You can speak confidently about the results
- ✅ Judges are impressed by the analysis, not the contracts themselves