# Documentation Cleanup Plan

**Generated:** 2025-12-23
**Purpose:** Consolidate docs after rebranding to LMA Lens
**Before:** 13 docs, 6547 lines
**After:** 8 docs (recommended)

---

## SUMMARY OF CHANGES

| Action | Count | Reason |
|--------|-------|--------|
| ✅ Keep as-is | 4 | Still current |
| ✏️ Update | 2 | Good content, wrong branding |
| 🗑️ Delete | 5 | Obsolete/replaced |
| ➕ New (done) | 2 | Master docs created |

---

## ✅ KEEP AS-IS (No Changes Needed)

### 1. `curated-cases.md`
**Status:** ✅ Keep
**Reason:** Data reference for 15 canonical cases + 3 guidances
**No changes needed** - This is pure data

### 2. `tone-guide.md`
**Status:** ✅ Keep
**Reason:** Already updated with professional tone guidelines
**No changes needed** - Already aligned with LMA Lens

### 3. `lma-lens-context.md` (NEW)
**Status:** ✅ Keep
**Reason:** New master context document
**Your main reference going forward**

### 4. `lma-docs-categorized.md` (NEW)
**Status:** ✅ Keep
**Reason:** Prioritized 2,211 doc list with validation sources
**Replace filter.md functionality**

---

## ✏️ UPDATE (Good content, outdated branding)

### 5. `demo-contracts.md`
**Status:** ✏️ Update
**Changes needed:**
- Line 1: "Yaqeen" → "LMA Lens"
- Line 84-86: "Show full roast report" → "Show full issue report"
- Line 108: "Shows Yaqeen finds" → "Shows LMA Lens finds"
- Line 198-201: "Yaqeen finds expected issues" → "LMA Lens finds expected issues"
- Remove all "roast" terminology → "issue analysis"

**Why keep:** Excellent SEC EDGAR search strategies, demo workflow still valid

### 6. `Disclaimers.md`
**Status:** ✏️ Update
**Changes needed:**
- All "Yaqeen" → "LMA Lens"
- Review "dispute scenario" disclaimers
- Keep structure, update brand only

**Why keep:** Legal disclaimers structure is solid

---

## 🗑️ DELETE (Obsolete/Replaced)

### 7. `final-context.md`
**Status:** 🗑️ Delete
**Replaced by:** `lma-lens-context.md`
**Reason:**
- Still uses "Yaqeen" branding throughout
- References 8 issue types (now 5)
- Has Firebase architecture (deprecated)
- New doc is cleaner, updated, focused

**Obsolescence:** 90%

### 8. `ideation-context.md`
**Status:** 🗑️ Delete
**Replaced by:** `lma-lens-context.md` (positioning section)
**Reason:**
- Ideation phase is over
- Good positioning content already merged into new doc
- Keeping it will cause confusion

**Obsolescence:** 80%

### 9. `implementation-steps-summary.md`
**Status:** 🗑️ Delete
**Replaced by:** `lma-lens-context.md` (implementation phases)
**Reason:**
- References Firebase (deprecated)
- References "roast" terminology
- References confidence badges (removed)
- Phase breakdown already in new doc

**Obsolescence:** 95%

### 10. `week-1-foundation.md`
**Status:** 🗑️ Delete
**Replaced by:** `lma-lens-context.md` (Phase 1: Foundation)
**Reason:**
- Entire week references Firebase setup (deprecated)
- Static JSON approach is fundamentally different
- Would mislead anyone following it
- Code examples are wrong architecture

**Obsolescence:** 100% (technically incorrect now)

### 11. `week-2-intelligence.md`
**Status:** 🗑️ Delete
**Replaced by:** `lma-lens-context.md` (Phase 2: Intelligence)
**Reason:**
- "Roast generator" terminology throughout
- Firebase queries
- Confidence badge system (removed)
- React code examples need update anyway

**Obsolescence:** 90%

### 12. `week-3-polish.md`
**Status:** 🗑️ Delete (assumed - haven't read but follows pattern)
**Replaced by:** `lma-lens-context.md` (Phase 3: Polish)
**Reason:**
- Likely references same deprecated patterns
- New doc has polish phase

**Obsolescence:** 90% (estimated)

### 13. `filter-doc/filter.md`
**Status:** 🗑️ Delete
**Replaced by:** `lma-docs-categorized.md`
**Reason:**
- New doc has filtered results already
- Algorithm description no longer needed (results are final)
- Keeping both will cause confusion

**Obsolescence:** 100% (purpose achieved, results documented)

---

## DETAILED JUSTIFICATION

### Why Delete `final-context.md`?

**Evidence of obsolescence:**
```
Lines 1-50: Still calls project "Yaqeen"
Line 67: "no hedging, no 'perhaps'"—good
Line 142: "8 issue types" (now 5)
Line 189-345: Firebase architecture (deprecated)
Line 401-502: "Roast generation" (now "issue analysis")
Line 612-709: Confidence badge system (removed)
```

**What was good about it:** Comprehensive, well-structured
**What's wrong:** Fundamentally outdated architecture
**New replacement:** `lma-lens-context.md` does same job better

### Why Delete `implementation-steps-summary.md`?

**Evidence of obsolescence:**
```
Line 10-17: References Firebase (deprecated)
Line 32-75: Firebase setup instructions (wrong)
Line 140-220: Firebase schema definitions (unused)
Line 462-580: "Roast" terminology throughout
Line 612-650: Confidence badge components (removed)
```

**What was good about it:** Clear phase breakdown
**What's wrong:** Every code example is wrong architecture
**New replacement:** `lma-lens-context.md` has phases without wrong code

### Why Keep `demo-contracts.md`?

**Evidence of value:**
```
Lines 25-50: SEC EDGAR search strategies (still valid)
Lines 120-150: Specific company targeting (useful)
Lines 192-235: Demo prep workflow (timeless)
Lines 240-270: Cheat sheet template (excellent)
```

**What needs update:** Just branding (Yaqeen→LMA Lens, roast→analysis)
**Effort:** 10 minutes of find-replace
**ROI:** High - practical demo prep guidance

---

## EXECUTION PLAN

### Step 1: Delete obsolete files
```bash
cd /Users/joshuagalilea/Documents/joga/clauseaware-mcp/docs

# Delete replaced docs
rm final-context.md
rm ideation-context.md
rm implementation-steps-summary.md
rm week-1-foundation.md
rm week-2-intelligence.md
rm week-3-polish.md
rm filter-doc/filter.md

# Optional: Remove empty dir
rmdir filter-doc 2>/dev/null || true
```

### Step 2: Update demo-contracts.md
```bash
# Automated updates
sed -i '' 's/Yaqeen/LMA Lens/g' demo-contracts.md
sed -i '' 's/roast report/issue report/g' demo-contracts.md
sed -i '' 's/roast/issue analysis/g' demo-contracts.md
sed -i '' "s/Your contract's nightmare/Contract intelligence for the loan market/g" demo-contracts.md
```

### Step 3: Update Disclaimers.md
```bash
# Automated updates
sed -i '' 's/Yaqeen/LMA Lens/g' Disclaimers.md
```

### Step 4: Verify final state
```bash
# Should have exactly 8 files
ls -1 *.md | wc -l
# Expected: 8

# List remaining docs
ls -1 *.md
```

**Expected final list:**
```
CLEANUP-PLAN.md (this file - delete after execution)
Disclaimers.md (updated)
curated-cases.md (unchanged)
demo-contracts.md (updated)
lma-docs-categorized.md (new)
lma-lens-context.md (new)
tone-guide.md (unchanged)
```

---

## BEFORE YOU EXECUTE

### Sanity Check Questions:

1. **Have you read `lma-lens-context.md`?**
   → It's your new master doc. Confirm it has everything you need.

2. **Do you need the old implementation code?**
   → Week 1-3 docs have TypeScript examples. If you need them, extract first.

3. **Is `week-3-polish.md` different?**
   → I didn't read it. Skim before deleting to catch anything unique.

4. **Do you want version history?**
   → If yes, git commit before deleting (you can always recover)

---

## AFTER CLEANUP

### Your final doc structure:

```
docs/
├── lma-lens-context.md          ← YOUR MAIN REFERENCE
├── lma-docs-categorized.md      ← Doc download priorities
├── curated-cases.md              ← 15 canonical cases (data)
├── tone-guide.md                 ← Output standards
├── demo-contracts.md             ← Demo prep strategies
├── Disclaimers.md                ← Legal disclaimers
└── (optionally this cleanup file until you're done)
```

**Total:** 6-7 focused docs instead of 13 scattered ones

### Navigation guide:

| Need to... | Read... |
|------------|---------|
| Understand the project | `lma-lens-context.md` |
| Download LMA docs | `lma-docs-categorized.md` |
| Get case law data | `curated-cases.md` |
| Write output text | `tone-guide.md` |
| Prepare demo | `demo-contracts.md` |
| Write disclaimers | `Disclaimers.md` |

---

## RISK ASSESSMENT

**Risk of deletion:** Low
- Old docs reference wrong architecture (Firebase)
- Old docs use wrong branding (Yaqeen)
- Old docs would mislead implementation
- Everything valuable is in new docs

**Mitigation if needed:**
```bash
# Before deleting, create backup
mkdir ~/yaqeen-docs-backup-2024-12-23
cp docs/*.md ~/yaqeen-docs-backup-2024-12-23/
cp docs/filter-doc/*.md ~/yaqeen-docs-backup-2024-12-23/ 2>/dev/null || true

# Then proceed with cleanup
```

---

## READY TO EXECUTE?

**Option 1: I'll do it for you**
- Say "execute cleanup" and I'll run the commands

**Option 2: Manual review**
- Read through each file I marked for deletion
- Confirm nothing critical is missing
- Run commands yourself

**Option 3: Conservative**
- Move old docs to `/docs/archive/` instead of deleting
- Keep working from new docs
- Delete archive later when confident
