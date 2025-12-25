Yaqeen Document Filtering Strategy
*Last Updated: 2025-12-23*
For: LMA Edge Hackathon - Adversarial Contract Intelligence Tool

1. GOAL & PURPOSE
Objective: Filter thousands of LMA documents to build a minimal, effective reference system for Yaqeen's clause-checking capabilities.

Why Filter Aggressively:

90% of LMA documents are not useful for clause analysis

Focus only on documents that help detect your 5 specific issue types

Build faster by ignoring irrelevant content

Create a maintainable reference database

2. THE 5 ISSUE TYPES - MATCH TO DOCUMENT TYPES
Issue Type	What You Need	Document Characteristics
1. Circular Definitions	Standard definitions database	Glossary, Definitions section of templates
2. Vague Terms	Clear, objective criteria for terms	Market practice guides, User guides
3. Outdated References	Current standards & transition guidance	Benchmark transition docs, Recent updates
4. Missing Cross-References	Complete document structure	Full templates, Structural guides
5. Inconsistent Terminology	Standardized terminology	Glossaries, Style guides, Templates
3. DOCUMENT TIERS - FILTERING HIERARCHY
TIER 1: MUST-HAVE (CRITICAL)
Keywords to filter for:

Recommended Form / Standard Form / Template

Facilities Agreement / Loan Agreement

Glossary / Definitions

User Guide to Primary Documentation

Why: These contain the actual clauses and definitions Yaqeen compares against.

TIER 2: SUPPORTING (VALUABLE)
Keywords to filter for:

Market Practice / Best Practice

Guide to / User Guide (not Primary Documentation)

Secondary + (Transfer / Assignment)

Insolvency / Security / Guarantee (if analyzing these clauses)

Why: Explains why clauses are written certain ways and shows acceptable variations.

TIER 3: SPECIALIZED (CONTEXT ONLY)
Keywords to filter for:

Sustainability / Green Loan

LIBOR / Benchmark / Risk-Free Rate

Regional / Jurisdiction (only if analyzing that region)

Why: Only reference when analyzing specific clause types.

TIER 4: SKIP (FOR NOW)
Keywords that indicate skipping:

Newsletter / Survey / Volume Report

Conference / Presentation / Webinar

Regulatory Response / Submission

Meeting Minutes / Agenda

Administrative / Membership

Country names (unless part of regional template)

Dates before 2020 (likely outdated)

4. FILTERING ALGORITHM
python
def categorize_lma_document(filename, description=""):
    """
    Categorize LMA documents for Yaqeen's reference system
    Returns: TIER_1, TIER_2, TIER_3, or SKIP
    """
    
    filename_lower = filename.lower()
    
    # TIER 1: Templates & Core Definitions
    tier1_keywords = [
        'recommended form', 'standard form', 'template',
        'facilities agreement', 'loan agreement',
        'glossary', 'definitions',
        'user guide to primary documentation'
    ]
    
    for keyword in tier1_keywords:
        if keyword in filename_lower:
            return "TIER_1"
    
    # TIER 2: Market Practice & Guides
    tier2_keywords = [
        'market practice', 'best practice',
        'user guide', 'guide to',
        'secondary', 'transfer', 'assignment',
        'insolvency', 'security', 'guarantee'
    ]
    
    for keyword in tier2_keywords:
        if keyword in filename_lower:
            return "TIER_2"
    
    # TIER 3: Specialized Topics
    tier3_keywords = [
        'sustainability', 'green loan',
        'libor', 'benchmark', 'risk-free rate',
        'regional', 'jurisdiction'
    ]
    
    for keyword in tier3_keywords:
        if keyword in filename_lower:
            return "TIER_3"
    
    # SKIP: Non-relevant documents
    skip_keywords = [
        'newsletter', 'survey', 'volume',
        'conference', 'presentation', 'webinar',
        'regulatory', 'submission', 'response',
        'meeting', 'agenda', 'administrative',
        'membership'
    ]
    
    for keyword in skip_keywords:
        if keyword in filename_lower:
            return "SKIP"
    
    # Default: Skip if not clearly relevant
    return "SKIP"
5. PRIORITY EXTRACTION ORDER
PHASE 1: FOUNDATION (Week 1)
Glossary/Definitions document - Extract ALL terms

Primary Facility Agreement template - Extract clause structure

Guide to Syndicated Loans - Already have, use for context

PHASE 2: EXPANSION (Week 2)
User Guide to Primary Documentation - Extract clause explanations

Secondary Transfer documents - Extract transfer mechanics

Market Practice guides - Extract acceptable variations

PHASE 3: SPECIALIZED (If Needed)
Insolvency/Security guides - Only if those clauses appear

Sustainability/LIBOR guides - Only for specific issues

6. WHAT TO EXTRACT FROM EACH DOCUMENT
For Templates (TIER 1):
json
{
  "document": "LMA_Recommended_Form_Investment_Grade_Facility_Agreement.pdf",
  "extractions": {
    "definitions": ["all defined terms with their definitions"],
    "clause_structure": ["section hierarchy and numbering"],
    "standard_phrases": ["key boilerplate language"],
    "cross_references": ["how sections reference each other"]
  }
}
For Guides (TIER 2):
json
{
  "document": "LMA_Market_Practice_Guide_MAC_Clauses.pdf",
  "extractions": {
    "interpretation": ["how courts interpret these clauses"],
    "acceptable_variations": ["allowed deviations from template"],
    "pitfalls": ["common drafting errors to avoid"],
    "examples": ["good vs bad clause examples"]
  }
}
For Glossaries (TIER 1):
json
{
  "document": "LMA_LSTA_Glossary_of_Terms.pdf",
  "extractions": {
    "all_terms": {
      "term": "definition",
      "term": "definition",
      "...": "all terms"
    }
  }
}
7. IMPLEMENTATION CHECKPOINTS
Checkpoint 1: Document Collection
Have at least 1 TIER_1 Template document

Have the Glossary/Definitions document

Have the Guide to Syndicated Loans

Skip all SKIP-category documents

Checkpoint 2: Extraction Completion
Glossary extracted to JSON (100% of terms)

Template clauses extracted by section

Cross-reference mapping complete

Market practice notes attached to clauses

Checkpoint 3: Integration Testing
Yaqeen can detect circular definitions using glossary

Yaqeen can flag non-standard terminology

Yaqeen can identify missing references using template structure

All citations reference correct LMA documents

8. EXAMPLE: PROCESSING A BATCH OF DOCUMENTS
Input List:

text
1. LMA_Recommended_Form_Investment_Grade_2019.pdf
2. LMA_Newsletter_Nov_2020.pdf
3. LMA_Market_Practice_Sustainability_2021.pdf
4. LMA_Glossary_Terms_2020.pdf
5. LMA_Conference_Slides_2019.pdf
Filtering Result:

text
1. TIER_1  → EXTRACT FULLY
2. SKIP    → IGNORE
3. TIER_3  → EXTRACT ONLY if analyzing green loans
4. TIER_1  → EXTRACT FULLY
5. SKIP    → IGNORE
Time Saved: 3/5 documents ignored immediately.

9. HANDLING MEMBER-ONLY DOCUMENTS
Strategy when access is restricted:

Use filenames and descriptions to infer content

Focus on publicly available documents for v1

Supplement with English case law for legal grounding

Note gaps for future expansion

Example Inference:

Filename: LMA_User_Guide_Investment_Grade_2022.pdf

Inference: Likely explains each clause in the template

Action: Still categorize as TIER_2, but note "member-only, use filename only"

10. MAINTENANCE & UPDATES
When to Re-filter:
Adding new issue types to Yaqeen

Expanding to new jurisdictions

Major market changes (new benchmarks, regulations)

Version Control:
text
/references/
  /v1/           # Hackathon version
    /templates/  # TIER_1 documents
    /guides/     # TIER_2 documents
    /glossary/   # Extracted terms
  /v2/           # Future expansion
11. IMMEDIATE ACTION ITEMS
Run filtering algorithm on your full document list

Download only TIER_1 documents first

Extract glossary immediately (highest value)

Build minimal reference database with what you have

Add TIER_2 documents only if time permits

12. REMINDER: YAQEEN'S FOCUS
You're building an adversarial analysis tool, not a complete LMA library. Each document must help:

✅ Detect one of your 5 issue types
✅ Cite as authority in a roast
✅ Compare user clauses against standards

If a document doesn't serve these purposes, skip it.

This filtering strategy ensures you build Yaqeen's reference system with maximum efficiency and minimum distraction. Focus on TIER_1 documents first, extract strategically, and ignore everything else.