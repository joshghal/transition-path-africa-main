// Loan Clause Templates - Based on LMA/SLLP Principles
// Sources: LMA Sustainability-Linked Loan Principles, LMA Guide to Transition Loans (2025)
// Reference: https://www.lsta.org/content/sustainability-linked-loan-principles-sllp/

import type { Sector, AfricanCountry } from '../types/index.js';

// ============================================
// LMA/SLLP 5 CORE COMPONENTS REFERENCE
// ============================================

export const SLLP_CORE_COMPONENTS = {
  1: {
    name: 'Selection of KPIs',
    description: 'KPIs must be relevant, core and material to the borrower\'s business, of high strategic importance, measurable using consistent methodology',
    requirements: [
      'Clearly defined and quantifiable',
      'Relevant, core and material to borrower\'s overall business',
      'Of high strategic significance to current and/or future operations',
      'Measurable on a consistent methodological basis',
      'Able to be benchmarked against industry standards where possible',
      'Externally verifiable'
    ]
  },
  2: {
    name: 'Calibration of SPTs',
    description: 'SPTs must represent a material improvement in the respective KPIs and be beyond a business-as-usual trajectory',
    requirements: [
      'Ambitious - represent material improvement in the KPI',
      'Beyond business-as-usual trajectory',
      'Beyond regulatory required targets',
      'Set in good faith',
      'Remain relevant throughout the loan term',
      'Aligned with science-based benchmarks where available'
    ]
  },
  3: {
    name: 'Loan Characteristics',
    description: 'An economic outcome must be linked to whether the selected pre-defined SPTs are met',
    requirements: [
      'Margin adjustment mechanism tied to SPT achievement',
      'Two-way margin ratchet (reduction for meeting, increase for missing)',
      'Clear measurement dates and methodology',
      'Defined consequences for target achievement/non-achievement'
    ]
  },
  4: {
    name: 'Reporting',
    description: 'Borrowers must report at least annually with information sufficient to allow lenders to monitor SPT performance',
    requirements: [
      'Annual reporting at minimum',
      'Up-to-date information on KPI performance',
      'Underlying methodology and assumptions disclosed',
      'Public disclosure encouraged (annual/sustainability reports)',
      'Representation as to accuracy of reporting'
    ]
  },
  5: {
    name: 'Verification',
    description: 'Independent external verification of borrower performance against each SPT at least annually',
    requirements: [
      'Qualified external reviewer (auditor, environmental consultant, rating agency)',
      'Pre-signing: verification of KPI/SPT appropriateness',
      'Post-signing: annual verification of SPT performance',
      'Limited or reasonable assurance level',
      'Verification for full duration of the loan'
    ]
  }
};

// ============================================
// TRANSITION LOAN SPECIFIC COMPONENTS (LMA 2025)
// ============================================

export const TRANSITION_LOAN_COMPONENTS = {
  1: {
    name: 'Enterprise-Wide Transition Strategy',
    description: 'Borrower must demonstrate a credible enterprise-wide transition strategy aligned with science-based pathways',
    requirements: [
      'Published transition plan or robust indicators of commitment',
      'Alignment with Paris Agreement goals (1.5°C or well-below 2°C)',
      'Science-based targets (SBTi validated or aligned)',
      'Clear decarbonization pathway with interim milestones',
      'Board-level accountability for transition'
    ]
  },
  2: {
    name: 'Use of Proceeds',
    description: 'Proceeds must fund activities with quantifiable, material emissions reductions within a defined timeframe',
    requirements: [
      'Clearly defined eligible project categories',
      'Quantifiable emissions reduction potential',
      'Material contribution to transition pathway',
      'Defined timeframe for achieving reductions',
      'May include capex, opex, R&D, or decommissioning costs'
    ]
  },
  3: {
    name: 'Project Evaluation & Selection',
    description: 'Clear governance process for project selection addressing pathway alignment and avoiding carbon lock-in',
    requirements: [
      'Documented selection criteria and process',
      'Alignment with enterprise transition strategy',
      'Absence of feasible lower-carbon alternatives assessed',
      'Environmental and social risk management',
      'Safeguards against carbon lock-in'
    ]
  },
  4: {
    name: 'Management of Proceeds',
    description: 'Net proceeds should be credited to a dedicated account with formal tracking',
    requirements: [
      'Dedicated account or equivalent tracking mechanism',
      'Formal internal process for allocation',
      'Proceeds allocated within defined timeframe',
      'Unallocated proceeds in temporary investments only',
      'Transparency in tracking and allocation'
    ]
  },
  5: {
    name: 'Reporting & Verification',
    description: 'Annual disclosures covering allocated amounts, achieved reductions, and forward-looking indicators',
    requirements: [
      'Annual reporting on use of proceeds',
      'Quantified emissions reductions achieved',
      'Forward-looking transition indicators',
      'External review encouraged for credibility',
      'Disclosure of methodology and assumptions'
    ]
  }
};

// ============================================
// CLAUSE TEMPLATES
// ============================================

export interface ClauseTemplate {
  id: string;
  name: string;
  component: number;  // SLLP component number
  category: 'kpi' | 'spt' | 'margin' | 'reporting' | 'verification' | 'use_of_proceeds' | 'general';
  template: string;
  variables: string[];
  notes: string;
  lmaReference: string;
}

export const CLAUSE_TEMPLATES: ClauseTemplate[] = [
  // ============================================
  // KPI SELECTION CLAUSES
  // ============================================
  {
    id: 'KPI_DEFINITION',
    name: 'KPI Definition Clause',
    component: 1,
    category: 'kpi',
    template: `"Key Performance Indicators" or "KPIs" means the sustainability performance metrics set out in Schedule [SCHEDULE_NUMBER] (Sustainability Performance Targets), being:

(a) [KPI_1_NAME]: [KPI_1_DEFINITION], measured in [KPI_1_UNIT];
(b) [KPI_2_NAME]: [KPI_2_DEFINITION], measured in [KPI_2_UNIT];
(c) [KPI_3_NAME]: [KPI_3_DEFINITION], measured in [KPI_3_UNIT],

each as more particularly described in Schedule [SCHEDULE_NUMBER] and calculated in accordance with [METHODOLOGY_REFERENCE].`,
    variables: ['SCHEDULE_NUMBER', 'KPI_1_NAME', 'KPI_1_DEFINITION', 'KPI_1_UNIT', 'KPI_2_NAME', 'KPI_2_DEFINITION', 'KPI_2_UNIT', 'KPI_3_NAME', 'KPI_3_DEFINITION', 'KPI_3_UNIT', 'METHODOLOGY_REFERENCE'],
    notes: 'KPIs should be relevant, core and material to borrower\'s business. Typically 2-4 KPIs are used.',
    lmaReference: 'SLLP Component 1 - Selection of KPIs'
  },
  {
    id: 'KPI_METHODOLOGY',
    name: 'KPI Methodology Clause',
    component: 1,
    category: 'kpi',
    template: `The Borrower shall calculate and measure each KPI in accordance with [METHODOLOGY] (the "KPI Methodology"). The KPI Methodology shall remain consistent throughout the term of this Agreement unless:

(a) a change is required by applicable law or regulation;
(b) a change is necessary to reflect a material change in the Borrower's business; or
(c) the Majority Lenders consent to such change,

provided that any such change shall be disclosed to the Sustainability Coordinator and reflected in the next Sustainability Compliance Certificate.`,
    variables: ['METHODOLOGY'],
    notes: 'Common methodologies: GHG Protocol for emissions, ISO 14064, GRI Standards',
    lmaReference: 'SLLP Component 1 - Measurable on consistent methodological basis'
  },

  // ============================================
  // SPT CALIBRATION CLAUSES
  // ============================================
  {
    id: 'SPT_DEFINITION',
    name: 'Sustainability Performance Targets Definition',
    component: 2,
    category: 'spt',
    template: `"Sustainability Performance Targets" or "SPTs" means the annual performance thresholds for each KPI as set out in the table below:

| KPI | Baseline ([BASELINE_YEAR]) | SPT Year 1 ([YEAR_1]) | SPT Year 2 ([YEAR_2]) | SPT Year 3 ([YEAR_3]) |
|-----|---------------------------|----------------------|----------------------|----------------------|
| [KPI_1_NAME] | [KPI_1_BASELINE] | [KPI_1_SPT_Y1] | [KPI_1_SPT_Y2] | [KPI_1_SPT_Y3] |
| [KPI_2_NAME] | [KPI_2_BASELINE] | [KPI_2_SPT_Y1] | [KPI_2_SPT_Y2] | [KPI_2_SPT_Y3] |
| [KPI_3_NAME] | [KPI_3_BASELINE] | [KPI_3_SPT_Y1] | [KPI_3_SPT_Y2] | [KPI_3_SPT_Y3] |

The SPTs have been calibrated to represent a material improvement beyond a business-as-usual trajectory and are aligned with [SCIENCE_BASED_REFERENCE].`,
    variables: ['BASELINE_YEAR', 'YEAR_1', 'YEAR_2', 'YEAR_3', 'KPI_1_NAME', 'KPI_1_BASELINE', 'KPI_1_SPT_Y1', 'KPI_1_SPT_Y2', 'KPI_1_SPT_Y3', 'KPI_2_NAME', 'KPI_2_BASELINE', 'KPI_2_SPT_Y1', 'KPI_2_SPT_Y2', 'KPI_2_SPT_Y3', 'KPI_3_NAME', 'KPI_3_BASELINE', 'KPI_3_SPT_Y1', 'KPI_3_SPT_Y2', 'KPI_3_SPT_Y3', 'SCIENCE_BASED_REFERENCE'],
    notes: 'SPTs must be ambitious, beyond BAU, and beyond regulatory requirements. Reference SBTi 1.5°C pathway requiring 42% reduction by 2030.',
    lmaReference: 'SLLP Component 2 - Calibration of SPTs'
  },
  {
    id: 'SPT_AMBITION_STATEMENT',
    name: 'SPT Ambition Statement',
    component: 2,
    category: 'spt',
    template: `The Parties acknowledge that the Sustainability Performance Targets:

(a) have been determined to be ambitious, representing a material improvement in the relevant Key Performance Indicators beyond a business-as-usual trajectory;
(b) are aligned with the [BORROWER_NAME]'s published transition strategy dated [STRATEGY_DATE];
(c) are consistent with the Science Based Targets initiative (SBTi) [PATHWAY] pathway, which requires a minimum [REDUCTION_PERCENT]% reduction in greenhouse gas emissions by [TARGET_YEAR]; and
(d) exceed current and reasonably anticipated regulatory requirements in [COUNTRY].

The calibration of the SPTs has been [verified/reviewed] by [VERIFIER_NAME] as set out in the [Second Party Opinion/Verification Report] dated [VERIFICATION_DATE].`,
    variables: ['BORROWER_NAME', 'STRATEGY_DATE', 'PATHWAY', 'REDUCTION_PERCENT', 'TARGET_YEAR', 'COUNTRY', 'VERIFIER_NAME', 'VERIFICATION_DATE'],
    notes: 'This clause establishes the credibility and ambition of the targets, referencing external validation.',
    lmaReference: 'SLLP Component 2 - Ambitious, beyond BAU, beyond regulatory'
  },

  // ============================================
  // MARGIN ADJUSTMENT CLAUSES
  // ============================================
  {
    id: 'MARGIN_RATCHET',
    name: 'Margin Adjustment Mechanism',
    component: 3,
    category: 'margin',
    template: `The Applicable Margin shall be adjusted on each Margin Adjustment Date as follows:

(a) if the Borrower has achieved all SPTs for the relevant Measurement Period, the Applicable Margin shall be reduced by [MARGIN_REDUCTION] basis points;

(b) if the Borrower has achieved [PARTIAL_THRESHOLD] or more (but not all) SPTs for the relevant Measurement Period, the Applicable Margin shall remain unchanged;

(c) if the Borrower has achieved fewer than [PARTIAL_THRESHOLD] SPTs for the relevant Measurement Period, the Applicable Margin shall be increased by [MARGIN_INCREASE] basis points,

in each case, as confirmed by the Sustainability Compliance Certificate delivered in accordance with Clause [REPORTING_CLAUSE] and verified in accordance with Clause [VERIFICATION_CLAUSE].

"Margin Adjustment Date" means the date falling [DAYS] Business Days after the delivery of each verified Sustainability Compliance Certificate.`,
    variables: ['MARGIN_REDUCTION', 'PARTIAL_THRESHOLD', 'MARGIN_INCREASE', 'REPORTING_CLAUSE', 'VERIFICATION_CLAUSE', 'DAYS'],
    notes: 'Standard margin adjustments range from 5-15 basis points. Two-way ratchet now required under 2025 SLLP updates.',
    lmaReference: 'SLLP Component 3 - Loan Characteristics'
  },
  {
    id: 'MARGIN_FLOOR',
    name: 'Margin Floor and Ceiling',
    component: 3,
    category: 'margin',
    template: `Notwithstanding any other provision of this Agreement:

(a) the Applicable Margin shall not be reduced below [MARGIN_FLOOR]% per annum (the "Margin Floor"); and
(b) the Applicable Margin shall not be increased above [MARGIN_CEILING]% per annum (the "Margin Ceiling"),

in each case as a result of any Margin Adjustment pursuant to Clause [MARGIN_CLAUSE].`,
    variables: ['MARGIN_FLOOR', 'MARGIN_CEILING', 'MARGIN_CLAUSE'],
    notes: 'Floor and ceiling protect both parties from extreme margin movements.',
    lmaReference: 'SLLP Component 3 - Loan Characteristics'
  },

  // ============================================
  // REPORTING CLAUSES
  // ============================================
  {
    id: 'SUSTAINABILITY_REPORTING',
    name: 'Sustainability Reporting Obligation',
    component: 4,
    category: 'reporting',
    template: `The Borrower shall deliver to the Sustainability Coordinator:

(a) as soon as reasonably practicable and in any event within [DAYS] days after the end of each Measurement Period, a Sustainability Compliance Certificate in the form set out in Schedule [SCHEDULE_NUMBER] signed by a director or authorised signatory of the Borrower, certifying:

    (i) the Borrower's performance against each KPI for the relevant Measurement Period;
    (ii) whether each SPT has been achieved for that Measurement Period;
    (iii) the methodology and data sources used to calculate each KPI; and
    (iv) any material changes to the KPI Methodology since the previous Sustainability Compliance Certificate;

(b) concurrently with each Sustainability Compliance Certificate, the Verification Report in respect of that Measurement Period; and

(c) promptly upon becoming aware of the same, notice of any event or circumstance that has or is reasonably likely to have a material adverse effect on the Borrower's ability to achieve any SPT.`,
    variables: ['DAYS', 'SCHEDULE_NUMBER'],
    notes: 'Annual reporting is minimum requirement. Recommend 90-120 days after year-end for certificate delivery.',
    lmaReference: 'SLLP Component 4 - Reporting'
  },
  {
    id: 'PUBLIC_DISCLOSURE',
    name: 'Public Disclosure Requirement',
    component: 4,
    category: 'reporting',
    template: `The Borrower shall:

(a) make publicly available, through its annual report, sustainability report, or dedicated section of its website, information relating to its performance against the KPIs and SPTs, including:

    (i) the performance level achieved for each KPI;
    (ii) a qualitative assessment of the impact of the SPT achievement or non-achievement; and
    (iii) any material recalculations of the baseline or SPTs;

(b) ensure such public disclosure is consistent with the information provided in the Sustainability Compliance Certificate; and

(c) make such disclosure within [DAYS] days of delivery of the relevant Sustainability Compliance Certificate to the Sustainability Coordinator.`,
    variables: ['DAYS'],
    notes: 'Public disclosure enhances credibility and aligns with SLLP transparency expectations.',
    lmaReference: 'SLLP Component 4 - Public disclosure encouraged'
  },

  // ============================================
  // VERIFICATION CLAUSES
  // ============================================
  {
    id: 'EXTERNAL_VERIFICATION',
    name: 'External Verification Requirement',
    component: 5,
    category: 'verification',
    template: `The Borrower shall:

(a) engage a Verification Provider to verify the Borrower's performance against each KPI and SPT for each Measurement Period;

(b) procure that the Verification Provider provides a Verification Report in accordance with [ASSURANCE_STANDARD] providing [limited/reasonable] assurance as to:

    (i) the accuracy of the KPI data reported in the Sustainability Compliance Certificate;
    (ii) whether each SPT has been achieved for the relevant Measurement Period; and
    (iii) the consistency of the KPI Methodology with the methodology set out in Schedule [SCHEDULE_NUMBER];

(c) deliver the Verification Report to the Sustainability Coordinator concurrently with the relevant Sustainability Compliance Certificate.

"Verification Provider" means [VERIFIER_NAME] or such other independent qualified external reviewer with relevant expertise as may be approved by the Sustainability Coordinator (such approval not to be unreasonably withheld or delayed).`,
    variables: ['ASSURANCE_STANDARD', 'SCHEDULE_NUMBER', 'VERIFIER_NAME'],
    notes: 'Common assurance standards: ISAE 3000, ISAE 3410 (GHG), AA1000AS. Verification now mandatory under 2025 SLLP updates.',
    lmaReference: 'SLLP Component 5 - Verification'
  },
  {
    id: 'VERIFICATION_PROVIDER_STANDARDS',
    name: 'Verification Provider Standards',
    component: 5,
    category: 'verification',
    template: `The Verification Provider shall:

(a) be independent of the Borrower and any member of the Group;
(b) have relevant expertise in [SECTOR] sector sustainability metrics and verification;
(c) conduct the verification in accordance with [ASSURANCE_STANDARD] or equivalent internationally recognised assurance standard;
(d) have appropriate professional indemnity insurance coverage; and
(e) be a member of or accredited by [ACCREDITATION_BODY] or an equivalent professional body.

The costs of external verification shall be borne by the Borrower.`,
    variables: ['SECTOR', 'ASSURANCE_STANDARD', 'ACCREDITATION_BODY'],
    notes: 'Common accreditation bodies: RICS, IEMA, GHG Protocol verifiers, Big 4 accounting firms.',
    lmaReference: 'SLLP Component 5 - Qualified external reviewer'
  },

  // ============================================
  // USE OF PROCEEDS CLAUSES (TRANSITION LOANS)
  // ============================================
  {
    id: 'USE_OF_PROCEEDS',
    name: 'Use of Proceeds - Transition Loan',
    component: 2,
    category: 'use_of_proceeds',
    template: `The Borrower shall apply the proceeds of the Facility exclusively towards [ELIGIBLE_PROJECT_DESCRIPTION] (the "Eligible Project") in [COUNTRY], being a project that:

(a) forms part of the Borrower's transition strategy as set out in [TRANSITION_PLAN_REFERENCE];
(b) is expected to result in quantifiable greenhouse gas emissions reductions of at least [EXPECTED_REDUCTION] tCO2e per annum;
(c) contributes materially to the Borrower's achievement of its science-based targets;
(d) does not result in carbon lock-in or stranded asset risk; and
(e) complies with the eligibility criteria set out in Schedule [SCHEDULE_NUMBER] (Eligible Project Criteria).

The Borrower shall not use any proceeds of the Facility for:
(i) exploration, production or transportation of fossil fuels;
(ii) deforestation or activities harmful to biodiversity; or
(iii) any activity that would materially compromise the Borrower's transition pathway.`,
    variables: ['ELIGIBLE_PROJECT_DESCRIPTION', 'COUNTRY', 'TRANSITION_PLAN_REFERENCE', 'EXPECTED_REDUCTION', 'SCHEDULE_NUMBER'],
    notes: 'Transition loan specific clause. Proceeds must fund activities with quantifiable emissions reductions.',
    lmaReference: 'LMA Transition Loan Guide - Use of Proceeds'
  },
  {
    id: 'PROCEEDS_MANAGEMENT',
    name: 'Management of Proceeds',
    component: 4,
    category: 'use_of_proceeds',
    template: `The Borrower shall:

(a) credit the net proceeds of each Utilisation to a segregated account (the "Transition Proceeds Account") or establish an equivalent internal tracking mechanism acceptable to the Sustainability Coordinator;

(b) allocate proceeds from the Transition Proceeds Account to Eligible Projects within [ALLOCATION_PERIOD] months of each Utilisation;

(c) maintain records documenting:
    (i) the allocation of proceeds to each Eligible Project;
    (ii) the expected and actual emissions reductions from each Eligible Project; and
    (iii) any temporary investments of unallocated proceeds;

(d) ensure that pending allocation, any unallocated proceeds are held in cash or cash-equivalent instruments only; and

(e) report to the Lenders on the allocation and impact of proceeds in accordance with Clause [REPORTING_CLAUSE].`,
    variables: ['ALLOCATION_PERIOD', 'REPORTING_CLAUSE'],
    notes: 'Proceeds management ensures traceability and accountability.',
    lmaReference: 'LMA Transition Loan Guide - Management of Proceeds'
  },

  // ============================================
  // TRANSITION STRATEGY CLAUSES
  // ============================================
  {
    id: 'TRANSITION_STRATEGY_REPRESENTATION',
    name: 'Transition Strategy Representation',
    component: 1,
    category: 'general',
    template: `The Borrower represents and warrants to each Finance Party that:

(a) the Borrower has adopted a board-approved transition strategy (the "Transition Strategy") that:
    (i) is aligned with the goals of the Paris Agreement to limit global temperature increase to 1.5°C above pre-industrial levels;
    (ii) includes science-based interim and long-term emissions reduction targets;
    (iii) covers Scope 1, Scope 2, and material Scope 3 emissions;
    (iv) is publicly disclosed or available to the Lenders upon request;

(b) the Transition Strategy has been [validated by the Science Based Targets initiative (SBTi) / reviewed by [REVIEWER_NAME] who has issued a [Second Party Opinion / Verification Report] dated [DATE]];

(c) the Eligible Project is consistent with and contributes to the achievement of the Transition Strategy; and

(d) the Borrower has adequate resources, governance, and expertise to implement the Transition Strategy.`,
    variables: ['REVIEWER_NAME', 'DATE'],
    notes: 'Entity-level transition strategy is a core requirement for transition loans.',
    lmaReference: 'LMA Transition Loan Guide - Enterprise-Wide Transition Strategy'
  },
  {
    id: 'TRANSITION_STRATEGY_COVENANT',
    name: 'Transition Strategy Maintenance Covenant',
    component: 1,
    category: 'general',
    template: `The Borrower shall:

(a) maintain and implement its Transition Strategy throughout the term of this Agreement;

(b) not make any material amendment to its Transition Strategy without prior written notice to the Sustainability Coordinator, such notice to include:
    (i) details of the proposed amendment;
    (ii) the reasons for the amendment; and
    (iii) an assessment of the impact on the Eligible Project and the SPTs;

(c) update its Transition Strategy at least every [UPDATE_PERIOD] years to reflect:
    (i) developments in climate science and policy;
    (ii) changes in the Borrower's business or operations;
    (iii) progress against existing targets; and
    (iv) evolving best practice in transition planning;

(d) notify the Sustainability Coordinator promptly upon becoming aware of any event or circumstance that may materially impair its ability to achieve the Transition Strategy.`,
    variables: ['UPDATE_PERIOD'],
    notes: 'Transition strategies should be living documents, updated to reflect evolving science and best practice.',
    lmaReference: 'LMA Transition Loan Guide - Credibility Assessment'
  }
];

// ============================================
// SCHEDULE TEMPLATES
// ============================================

export interface ScheduleTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
}

export const SCHEDULE_TEMPLATES: ScheduleTemplate[] = [
  {
    id: 'KPI_SPT_SCHEDULE',
    name: 'Schedule - Sustainability Performance Targets',
    description: 'Detailed KPI and SPT schedule to be appended to loan agreement',
    template: `SCHEDULE [NUMBER]
SUSTAINABILITY PERFORMANCE TARGETS

PART A - KEY PERFORMANCE INDICATORS

1. KPI Definitions

[KPI_TABLE]

2. Baseline Values and SPT Trajectory

| KPI | Baseline Year | Baseline Value | Year 1 SPT | Year 2 SPT | Year 3 SPT | Year 4 SPT | Year 5 SPT |
|-----|---------------|----------------|------------|------------|------------|------------|------------|
[SPT_TABLE_ROWS]

3. Methodology

The KPIs shall be calculated in accordance with the following methodologies:

(a) GHG Emissions: The Greenhouse Gas Protocol Corporate Standard (as updated from time to time)
(b) Energy Consumption: [ENERGY_METHODOLOGY]
(c) [OTHER_KPI_METHODOLOGY]

4. Science-Based Alignment

The SPTs have been calibrated to align with:
- Science Based Targets initiative (SBTi) [PATHWAY] pathway
- Paris Agreement Article 4 requirements
- [COUNTRY] Nationally Determined Contribution (NDC)

The targets represent a [REDUCTION_PERCENT]% reduction by [TARGET_YEAR], which [exceeds/meets] the SBTi requirement of [SBTI_REQUIREMENT]% reduction for a 1.5°C-aligned pathway.

PART B - MARGIN ADJUSTMENT

1. Margin Adjustment Table

| SPTs Achieved | Margin Adjustment |
|---------------|-------------------|
| All SPTs met | -[MARGIN_REDUCTION] bps |
| [PARTIAL] or more SPTs met | No adjustment |
| Fewer than [PARTIAL] SPTs met | +[MARGIN_INCREASE] bps |

2. Measurement Period

Each period of 12 months ending on [MEASUREMENT_DATE] in each year, commencing with the period ending on [FIRST_MEASUREMENT_DATE].

3. Margin Adjustment Date

The date falling [DAYS] Business Days after delivery of a verified Sustainability Compliance Certificate.`
  },
  {
    id: 'SUSTAINABILITY_COMPLIANCE_CERTIFICATE',
    name: 'Form of Sustainability Compliance Certificate',
    description: 'Template certificate for annual sustainability reporting',
    template: `SUSTAINABILITY COMPLIANCE CERTIFICATE

To: [AGENT] as Agent and Sustainability Coordinator
From: [BORROWER]
Date: [DATE]

Dear Sirs,

[FACILITY_AGREEMENT_REFERENCE] (the "Agreement")

1. We refer to the Agreement. This is a Sustainability Compliance Certificate.

2. We confirm that:

   (a) The performance of [BORROWER] against each KPI for the Measurement Period ending [MEASUREMENT_DATE] is as follows:

   | KPI | SPT | Actual Performance | SPT Achieved? |
   |-----|-----|-------------------|---------------|
   [KPI_PERFORMANCE_TABLE]

   (b) [All/[NUMBER]] SPTs have been achieved for this Measurement Period.

   (c) The applicable Margin Adjustment is: [MARGIN_ADJUSTMENT] basis points.

   (d) The methodology used to calculate each KPI is consistent with Schedule [SCHEDULE] of the Agreement [except as disclosed below].

   (e) [There have been no material changes to the KPI Methodology / The following material changes have been made to the KPI Methodology: [DETAILS]].

3. The Verification Report from [VERIFIER] providing [limited/reasonable] assurance on the above matters is attached.

4. [We confirm that there are no events or circumstances that have or are reasonably likely to have a material adverse effect on our ability to achieve any SPT / We notify you of the following: [DETAILS]].

Signed: _______________________
Name: [NAME]
Title: [TITLE]
For and on behalf of [BORROWER]`
  }
];

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getClausesByCategory(category: ClauseTemplate['category']): ClauseTemplate[] {
  return CLAUSE_TEMPLATES.filter(c => c.category === category);
}

export function getClausesByComponent(component: number): ClauseTemplate[] {
  return CLAUSE_TEMPLATES.filter(c => c.component === component);
}

export function getClauseById(id: string): ClauseTemplate | undefined {
  return CLAUSE_TEMPLATES.find(c => c.id === id);
}

export function fillClauseTemplate(
  clause: ClauseTemplate,
  values: Record<string, string | number>
): string {
  let filled = clause.template;
  for (const [key, value] of Object.entries(values)) {
    filled = filled.replace(new RegExp(`\\[${key}\\]`, 'g'), String(value));
  }
  return filled;
}

export function getAllClauseCategories(): ClauseTemplate['category'][] {
  return ['kpi', 'spt', 'margin', 'reporting', 'verification', 'use_of_proceeds', 'general'];
}

// ============================================
// MARGIN RATCHET PRESETS
// ============================================

export interface MarginRatchetPreset {
  name: string;
  description: string;
  reduction: number;  // basis points
  increase: number;   // basis points
  partialThreshold: string;
}

export const MARGIN_RATCHET_PRESETS: MarginRatchetPreset[] = [
  {
    name: 'Standard',
    description: 'Common market standard for investment-grade borrowers',
    reduction: 5,
    increase: 5,
    partialThreshold: '2 out of 3'
  },
  {
    name: 'Aggressive',
    description: 'Higher stakes structure for ambitious targets',
    reduction: 10,
    increase: 10,
    partialThreshold: 'All'
  },
  {
    name: 'Conservative',
    description: 'Lower adjustment for first-time SLL borrowers',
    reduction: 2.5,
    increase: 2.5,
    partialThreshold: '1 out of 3'
  },
  {
    name: 'Asymmetric',
    description: 'Greater penalty for missing targets than reward for achieving',
    reduction: 5,
    increase: 15,
    partialThreshold: '2 out of 3'
  }
];
