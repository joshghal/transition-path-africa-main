# LMA Lens Documentation

**Project:** LMA Lens - Compliance Infrastructure for the Loan Market
**Hackathon:** LMA EDGE Hackathon ($25,000 USD prizes)
**Status:** Active Development

---

## Quick Links

| Document | Purpose |
|----------|---------|
| [PIVOT-v2-strategy.md](./PIVOT-v2-strategy.md) | **START HERE** - Full strategy, vision, commercial model |
| [IMPLEMENTATION-CHECKLIST.md](./IMPLEMENTATION-CHECKLIST.md) | Daily implementation tasks |
| [tone-guide.md](./tone-guide.md) | Output formatting standards |
| [curated-cases.md](./curated-cases.md) | 18 canonical English law cases |
| [demo-contracts.md](./demo-contracts.md) | How to find demo contracts |
| [Disclaimers.md](./Disclaimers.md) | Legal disclaimers |

---

## What Changed (v1 → v2)

### The Pivot

| Aspect | v1 (Old) | v2 (New) |
|--------|----------|----------|
| **Positioning** | "Contract analysis tool" | "Compliance infrastructure" |
| **Scope** | 1 category (Loan Documents) | 2 categories (Docs + ESG) |
| **Differentiator** | "AI-powered" | "LMA-native" (1,829 docs) |
| **Value Prop** | "Find issues" | "Guarantee compliance" |
| **Vision** | Point solution | Platform / rails |

### Why We Pivoted

1. **Original parser accuracy** was blocking progress
2. **"Contract analysis" is crowded** - Kira, eBrevia, LawGeex
3. **Hackathon needs** commercially viable, bold, scalable
4. **1,829 LMA documents** = untapped unique asset

### New Features

1. **LMA Template Fingerprinting** - Identify which LMA version
2. **Deviation Detection** - Compare to current LMA standard
3. **LIBOR/RFR Scanner** - Regulatory compliance check
4. **ESG Greenwashing Detector** - SLL Principles validation

---

## Hackathon Categories

We're entering **two categories**:

### Category 2: Loan Documents
> "Streamlining creation and negotiation of lengthy agreements, identifying inconsistencies"

**Our solution:** LMA version detection + deviation tracking + LIBOR compliance

### Category 5: Greener Lending
> "Capturing, verifying, sharing ESG data to support sustainable outcomes"

**Our solution:** SLL Principles compliance checker + greenwashing detector

---

## Key Numbers

| Metric | Value |
|--------|-------|
| LMA documents (training data) | 1,829 |
| LIBOR transition docs | 110 |
| ESG/green lending docs | 56 |
| Markup/comparison docs | 101 |
| Target ARR Year 1 | £500K |
| Syndicated loan market | $5T+ |

---

## Directory Structure

```
docs/
├── README.md                    # This file
├── PIVOT-v2-strategy.md        # Full strategy document
├── IMPLEMENTATION-CHECKLIST.md # Implementation tasks
├── tone-guide.md               # Output formatting
├── curated-cases.md            # 18 canonical cases
├── demo-contracts.md           # Demo contract guidance
├── Disclaimers.md              # Legal disclaimers
├── lma-docs-categorized.md     # LMA document categories
└── archive/                    # Old docs (reference only)
    ├── lma-lens-context-v1.md  # Original strategy
    ├── week-1-foundation.md
    ├── week-2-intelligence.md
    └── week-3-polish.md
```

---

## Getting Started

1. **Read the strategy:** [PIVOT-v2-strategy.md](./PIVOT-v2-strategy.md)
2. **Check implementation tasks:** [IMPLEMENTATION-CHECKLIST.md](./IMPLEMENTATION-CHECKLIST.md)
3. **Understand output tone:** [tone-guide.md](./tone-guide.md)
4. **Start building:** See checklist Day 1-2 tasks

---

## The Pitch (5-Second Version)

> "We trained on 1,829 LMA documents to build compliance infrastructure for the loan market. Every contract validated. Every ESG claim verified. Non-compliance becomes impossible."

---

**Last Updated:** 2025-12-24
