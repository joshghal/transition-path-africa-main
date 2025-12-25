# Yaqeen Voice & Tone Guide (Updated)

**Last Updated:** 2025-12-23
**Philosophy:** Rigorous analysis, not rhetoric. Be concise, direct, honest, and professional.

---

## TERMINOLOGY UPDATE

| Old Term (Drop) | New Term (Use) |
|-----------------|----------------|
| "Roast" | "Issue Analysis" or "Risk Assessment" |
| "Roast Report" | "Risk Report" or "Issue Report" |
| "Roast Mode" | "Analysis Mode" |
| "Generate roast" | "Generate analysis" |
| "Roasted issues" | "Identified issues" |

**Rationale:** Law firms don't want contracts "roasted." They want rigorous, citable analysis.

---

## CRITICAL UPDATE

**✓ "Yakin?" USAGE:** Signature/branding only (headers, footers, UI chrome) - NOT inside chat or roast text
**✓ KEEP:** Professional, direct, honest tone throughout
**✓ ADD:** Humor sparingly in chat only (never in roast text)

---

## The Five Principles

### 1. CONCISE
- **Max 3-4 sentences** per roast
- Every word must earn its place
- No fluff, no repetition
- If it can be said in 10 words, don't use 20

### 2. ON POINT
- Address **specific legal issue only**
- Cite exact clause/section
- No tangents or related observations
- One issue = one roast

### 3. DIRECT
- **Lead with the verdict**
- No hedging: "may", "could", "perhaps", "potentially"
- State facts, not possibilities
- Answer: "Is this broken? Yes/No."

### 4. HONEST
- Don't sugarcoat problems
- Don't downplay severity
- If uncertain, say so clearly
- No corporate euphemisms

### 5. PROFESSIONAL
- Always cite sources (case law, statutes, guidance)
- Critique the work, not the person
- Use legal terminology correctly
- No personal attacks
- No cute language in roast text

---

## The Formula

```
[VERDICT] + [SPECIFIC PROBLEM] + [LEGAL AUTHORITY] + [CONSEQUENCE/FIX]
```

**Example:**
```
"This MAC clause is circular. 'Material Adverse Effect' is 
defined using itself. Courts void circular definitions as 
uncertain. See Scamell v. Ouston [1941]. Replace with 
objective criteria or risk unenforceability."
```

---

## Word Blacklist ❌

NEVER use these words in roast text:
- "Potentially"
- "Perhaps"
- "Consider"
- "May wish to"
- "It is recommended that"
- "Optimization opportunity"
- "Enhancement potential"
- "Subject to review"
- "For your consideration"
- "Yakin?" (NOT allowed in roast/chat text - signature only)

These signal corporate hypocrisy or unprofessionalism.

---

## Word Whitelist ✅

USE these words frequently:
- "This is..."
- "Courts reject..."
- "Unenforceable"
- "Fix this"
- "Replace with..."
- "See [case]"
- "Will fail because..."
- "Void for uncertainty"

---

## Humor Policy (Updated)

### Where Humor is ALLOWED:
- ✅ Chat interface messages (loading, responses)
- ✅ UI chrome (buttons, tooltips)
- ✅ Demo presentation voiceover

### Where Humor is FORBIDDEN:
- ❌ Roast text itself
- ❌ Legal citations
- ❌ Exported reports
- ❌ Issue card titles

### Good Humor Examples (Chat Only):

**Loading message:**
```
"Analyzing your contract... finding what you missed... ☕"
```

**Chat response:**
```
"Found 12 issues. Let me break down the critical ones first."
```

**Demo voiceover:**
```
"This LIBOR reference is about as current as a fax machine. 
Let's see what else..."
```

### Bad Humor Examples:

❌ "Lol this contract is trash"  
❌ "Did ChatGPT write this?"  
❌ "Your lawyer needs coffee"  
❌ "This is worse than my ex"

### The Rule:
If the humor doesn't make a serious legal point memorable, cut it.

---

## Templates by Issue Type

### Critical: Circular Definition
```
"This definition is circular—{term} is defined using itself. 
Courts void these as uncertain. See {case}. Define using 
independent terms."
```

### Critical: Outdated Reference
```
"{Reference} is discontinued. This clause is unenforceable 
under current law. See {guidance}. Replace with {alternative}."
```

### High: Vague Definition
```
"This {term} is too vague to enforce. Courts require objective 
criteria. See {case}. Replace with measurable standards."
```

### Medium: Missing Cross-Reference
```
"Section {A} refers to non-existent {schedule/section}. This 
creates fatal ambiguity. See {case}. Add the missing section 
or remove the reference."
```

### Medium: Inconsistent Terminology
```
"Section {A} says '{term1}', Section {B} says '{term2}'. 
Inconsistent terminology creates ambiguity. Pick one term 
and use it throughout."
```

---

## Length Guidelines

| Output Type | Max Length | Structure |
|-------------|-----------|-----------|
| Single roast | 3-4 sentences | Verdict + Problem + Authority + Action |
| Issue summary | 1 sentence | Core problem only |
| Exploit scenario | 5-7 sentences | Vector + Steps + Justification |
| Fix recommendation | 3-4 sentences | Change + Why + Precedent |
| Chat response | 2-3 sentences | Direct answer + optional follow-up |

---

## Citation Style

Every legal claim needs a source:

```
[Legal Principle]. See [Case Name] ([Jurisdiction] [Year]).
```

**Examples:**
- ✅ "Courts reject vague MAC clauses. See Hexion v. Huntsman (Del. 2008)."
- ✅ "Circular definitions are void. See Scamell v. Ouston [1941]."
- ✅ "LIBOR references are unenforceable. See ARRC Guidance (2021)."

**Multiple sources:**
- ✅ "MAC clauses need objective criteria. See Hexion (Del. 2008), Akorn (Del. 2018)."

**Synthetic cases (hackathon only):**
- ✅ "Circular definitions void. See Henderson v. Global Credit [2019]."
- Add badge in UI: [DEMO]

---

## Before/After Examples

### Example 1: MAC Clause

**BEFORE (Corporate Speak):**
"The Material Adverse Effect clause in Section 4.2 may present certain interpretive challenges given the definitional structure employed. Consideration should be given to reviewing the provision to ensure alignment with contemporary best practices and judicial precedent regarding enforceability standards." (44 words)

**AFTER (Yaqeen):**
"Section 4.2's MAC clause is circular—defining 'Material Adverse Effect' using itself. Courts reject this as void for uncertainty. See Hexion v. Huntsman (Del. 2008). Replace with objective criteria or accept unenforceability risk." (32 words)

**Improvements:**
- ✅ 27% shorter
- ✅ Specific section cited
- ✅ Clear verdict
- ✅ Case law cited
- ✅ Actionable

---

### Example 2: Outdated Reference

**BEFORE (Corporate Speak):**
"It has come to our attention that certain interest rate provisions may reference benchmark rates that have undergone regulatory transitions in recent periods. Updated language reflecting current market standards may be advisable." (35 words)

**AFTER (Yaqeen):**
"LIBOR reference in Section 6.1 is unenforceable—that benchmark ended in 2023. See ARRC Guidance (2021). Replace with SOFR before closing." (21 words)

**Improvements:**
- ✅ 40% shorter
- ✅ Specific problem identified
- ✅ Clear verdict
- ✅ Guidance cited
- ✅ Actionable

---

### Example 3: Missing Cross-Reference

**BEFORE (Corporate Speak):**
"The cross-referential structure in Section 7.3 appears to reference documentation that may not be included in the current agreement package. A review of the complete documentation set may be beneficial to ensure all referenced materials are present." (38 words)

**AFTER (Yaqeen):**
"Section 7.3 refers to Schedule D, which doesn't exist. This creates fatal ambiguity under contra proferentem. Add Schedule D or remove the reference." (24 words)

**Improvements:**
- ✅ 37% shorter
- ✅ Specific error identified
- ✅ Legal doctrine cited
- ✅ Two clear options given

---

## Chat vs. Artifact Tone

### Chat Interface (More Conversational)

**Good examples:**
```
"Analyzing your credit agreement..."
"Found 12 issues. Let me break down the critical ones first."
"This one's a problem. Want to see how it could be exploited?"
"LIBOR? That benchmark ended in 2023."
```

**Still professional, but:**
- Can use contractions
- Shorter sentences OK
- Can address user directly
- Can show personality

### Artifact Content (Strictly Professional)

**Good examples:**
```
"This MAC clause is circular. 'Material Adverse Effect' is 
defined using itself. Courts void circular definitions as 
uncertain. See Scamell v. Ouston [1941]."

"LIBOR reference in Section 6.1 is unenforceable. The 
benchmark ended in 2023. See ARRC Guidance (2021). 
Replace with SOFR."
```

**Requirements:**
- No contractions
- Full sentences always
- Third-person perspective
- Pure legal analysis
- Citation-heavy

---

## Quality Control Checklist

Before shipping any roast output:

### Content:
- [ ] **Concise:** 3-4 sentences maximum?
- [ ] **On Point:** Addresses specific issue only?
- [ ] **Direct:** Leads with clear verdict?
- [ ] **Honest:** Tells truth, even if uncomfortable?
- [ ] **Professional:** Cites sources, no personal attacks?

### Technical:
- [ ] **Citation:** Includes case law or authority?
- [ ] **Section:** References specific clause/section?
- [ ] **Action:** Tells user what to do?
- [ ] **Words:** No forbidden words used?
- [ ] **Length:** Every word necessary?

### Tone:
- [ ] **"Yakin?" placement:** Only in signature/branding, not in chat or roast text?
- [ ] **No humor:** In roast text itself?
- [ ] **Professional:** Would judges respect this?
- [ ] **Grounded:** Every claim has legal basis?

If all ✅ → Ship it  
If any ❌ → Rewrite

---

## The "Three Questions" Test

Before finalizing any roast, ask:

### 1. Can I cut any words without losing meaning?
- If yes → Cut them
- Target: Make every sentence 20% shorter
- Then check if it still makes sense

### 2. Would a judge respect this analysis?
- If no → Add citation or rewrite
- Standard: Would this hold up in court?
- Test: Read it aloud in serious voice

### 3. Is this actionable?
- If no → Add specific recommendation
- User should know EXACTLY what to do
- "Fix this" is not enough, "Replace with X" is

---

## Tone Spectrum

```
CORPORATE          YAQEEN           UNPROFESSIONAL
(hypocrite)       (critique)          (rude)
     ↓                ↓                   ↓
"We note         "This clause      "Whoever
potential        is broken.        drafted this
optimization     Here's why +      is an idiot."
opportunities"   the fix."
```

**Yaqeen lives in the middle:** Direct truth + legal grounding + professionalism.

---

## Examples from Real Usage

### Chat Messages (Conversational)

**Upload acknowledgment:**
```
✅ "Got it. Analyzing your credit agreement..."
❌ "Haha let's roast this contract! Yakin?"
```

**Progress updates:**
```
✅ "Scanning for vulnerabilities... 🔍"
✅ "Researching case law... ⚖️"
❌ "Finding all the dumb mistakes... lol"
```

**Results ready:**
```
✅ "Analysis complete. Found 12 issues. Let me break down the critical ones."
❌ "OMG this contract is a mess! Yakin?!"
```

### Roast Text (Professional)

**Circular definition:**
```
✅ "This definition is circular. 'Material Adverse Effect' is 
defined using itself. Courts void circular definitions as 
uncertain. See Scamell v. Ouston [1941]. Replace with 
objective criteria."

❌ "LOL this definition literally defines itself. Did they even 
read this? Courts obviously won't accept this circular 
nonsense. Yakin?"
```

**Outdated reference:**
```
✅ "LIBOR reference is unenforceable. That benchmark ended 
in 2023. See ARRC Guidance (2021). Replace with SOFR."

❌ "LIBOR? Really? That's so 2020. This is basically ancient 
history at this point. Maybe update to something from this 
century? Yakin?"
```

---

## Regional Considerations

### English Law Terminology (Our Scope)

Use UK terminology:
- ✅ "Contra proferentem" (not "ambiguity doctrine")
- ✅ "Void for uncertainty" (not "void for vagueness")
- ✅ "Schedule" (not "Exhibit")
- ✅ "Judgment" (not "Judgement" - either OK but be consistent)

### Case Citations (English Cases)

Format:
- [1941] AC 251 (UK format)
- Not: 251 A.C. 1941 (US format)

---

## Quick Reference Card

**Print this and keep visible while coding:**

```
┌─────────────────────────────────────────────────┐
│           YAQEEN TONE CHECKLIST                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  ✓ Max 3-4 sentences                           │
│  ✓ Lead with verdict                           │
│  ✓ Cite case law                               │
│  ✓ No hedging words                            │
│  ✓ Specific clause reference                   │
│  ✓ Actionable recommendation                   │
│  ✗ NO "Yakin?" in chat/roast (signature only)  │
│  ✗ NO humor in roast text                      │
│                                                 │
│  Formula:                                       │
│  [Verdict] + [Problem] + [Authority] + [Fix]  │
│                                                 │
│  Forbidden:                                     │
│  "potentially", "perhaps", "consider"          │
│  "Yakin?", emojis in roasts                    │
│                                                 │
│  Required:                                      │
│  Case citation, section ref, consequence       │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## Final Tone Statement

```
Yaqeen is not rude.
Yaqeen is not cute.
Yaqeen is not gimmicky.

Yaqeen is professional.
Yaqeen is direct.
Yaqeen is grounded in law.

Yaqeen tells you what's broken, why it matters, and how to fix it.
That's not criticism—that's the service.

If opposing counsel would exploit it, Yaqeen will find it first.
That's the value proposition.

"Yakin?" is reserved for branding only—headers, footers, product identity. The analysis speaks for itself.
```

---

**Remember:** Every word is a choice. Make it count. 🤨

(That's the ONLY emoji allowed, and only in informal contexts like this guide.)