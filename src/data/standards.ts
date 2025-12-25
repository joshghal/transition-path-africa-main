// SBTi Net-Zero Standard V2 and Paris Agreement Framework
// Sources: SBTi Official, UNFCCC Paris Agreement

import type { ProjectInput, SBTiAssessment, ParisAlignment } from '../types/index.js';

// ============================================
// SBTi V2 REQUIREMENTS (Verified from docs)
// ============================================

export const SBTI_V2 = {
  timeline: {
    draftPublished: 'March 2025',
    secondConsultation: 'November 2025',
    finalVersion: 'Spring 2026',
    mandatoryForNewTargets: '2027',
    v2Baseline: '2028'
  },

  scope1: {
    approaches: [
      {
        id: 'linear',
        name: 'Linear Pathway',
        description: 'Reduce emissions linearly to net-zero'
      },
      {
        id: 'low_carbon_share',
        name: 'Low-Carbon Share',
        description: 'Increase share of low-carbon activities over time'
      },
      {
        id: 'asset_decarbonization',
        name: 'Asset Decarbonization Plans',
        description: 'Decarbonize assets based on technological readiness'
      }
    ]
  },

  scope2: {
    separationRequired: true,
    requirements: [
      'Location-based Scope 2 target',
      'Procurement-based target (market-based OR zero-carbon electricity target)'
    ],
    lowCarbonElectricityDeadline: 2040
  },

  scope3: {
    thresholds: {
      mustInclude: 5,           // >5% of Scope 3 must be included
      emissionIntensive: 1,     // >1% OR >10,000 tCO2e/year
      emissionIntensiveAbsolute: 10000
    },
    methods: [
      {
        id: 'intensity',
        name: 'Emissions intensity targets',
        description: 'Cut CO2 per unit of product/service'
      },
      {
        id: 'activity',
        name: 'Activity alignment targets',
        description: 'Increase share meeting SBTi benchmarks'
      },
      {
        id: 'counterparty',
        name: 'Counterparty alignment targets',
        description: 'Ensure suppliers/customers have validated SBTs'
      }
    ]
  },

  supplierEngagement: {
    emissionIntensiveTier1By: 2030,
    allTier1By: 2050,
    linearProrating: true
  },

  categories: {
    A: {
      longTermScope1_2: 'Required',
      longTermScope3: 'Optional'
    },
    B: {
      longTermScope1_2: 'Optional',
      longTermScope3: 'Optional'
    }
  }
};

// ============================================
// PARIS AGREEMENT ARTICLES (Verified)
// ============================================

export const PARIS_AGREEMENT = {
  article2: {
    title: 'Purpose & Goals',
    goals: {
      '2.1a': {
        description: 'Temperature goal',
        requirement: 'Hold global temperature increase to well below 2°C, pursue 1.5°C'
      },
      '2.1b': {
        description: 'Adaptation',
        requirement: 'Increase ability to adapt and foster climate resilience'
      },
      '2.1c': {
        description: 'Finance flows',
        requirement: 'Make finance flows consistent with low-GHG, climate-resilient development',
        significance: 'Requires transformation of ALL global finance, not just developed→developing transfers'
      }
    }
  },

  article4: {
    title: 'Nationally Determined Contributions (NDCs)',
    provisions: {
      '4.2': 'Parties shall prepare, communicate, and maintain successive NDCs',
      '4.3': 'Each successive NDC represents progression beyond current NDC',
      '4.4': 'Developed: economy-wide absolute targets; Developing: encouraged to move toward economy-wide',
      '4.6': 'LDCs and SIDS may prepare strategies reflecting special circumstances',
      '4.9': 'NDCs communicated every 5 years'
    }
  },

  article6: {
    title: 'Cooperative Approaches & Markets',
    mechanisms: {
      '6.2': 'Bilateral/multilateral carbon trading (ITMOs)',
      '6.4': 'New centralized mechanism replacing CDM',
      '6.8': 'Non-market approaches'
    },
    keyFeatures: [
      'Creates linkages between mitigation, adaptation, finance, technology transfer',
      'Enables carbon market mechanisms',
      'Requires environmental integrity',
      'Requires avoidance of double counting'
    ]
  },

  article9: {
    title: 'Climate Finance',
    provisions: {
      '9.1': 'Developed parties shall provide financial resources to developing parties',
      '9.3': 'Developed parties should continue to take the lead in mobilizing finance',
      '9.4': 'Scaled-up finance should aim for balance between adaptation and mitigation',
      '9.5': 'Biennial communications on indicative quantitative/qualitative info',
      '9.7': 'Report on financial support provided'
    },
    commitments: {
      pre2025: '$100 billion/year (2020-2025)',
      post2025: 'NCQG (New Collective Quantified Goal) - adopted at COP29',
      ndcNeeds: '$5.8-13.6 trillion cumulatively by 2030'
    }
  },

  article13: {
    title: 'Enhanced Transparency Framework',
    components: {
      '13.5': 'Transparency of action (emissions inventories, NDC progress)',
      '13.6': 'Transparency of support (finance provided/received)',
      '13.7': 'National inventory report + progress tracking',
      '13.9': 'Developed parties: report on finance provided',
      '13.10': 'Developing parties: report on finance needed and received'
    },
    framework: [
      'Harmonized MRV (monitoring, reporting, verification)',
      'Clarity on NDC progress tracking',
      'Aggregate view of global climate finance flows'
    ]
  }
};

// ============================================
// ASSESSMENT FUNCTIONS
// ============================================

export function assessSBTiAlignment(project: ProjectInput): SBTiAssessment {
  const feedback: string[] = [];
  let scope1Aligned = false;
  let scope2Aligned = false;
  let scope3Aligned = false;
  const scope3MaterialCategories: string[] = [];

  // Scope 1 Assessment
  // Handle zero-emission projects (e.g., solar, wind)
  if (project.currentEmissions.scope1 === 0 && project.targetEmissions.scope1 === 0) {
    scope1Aligned = true;
    feedback.push('Scope 1: Zero direct emissions - inherently aligned (renewable/clean technology)');
  } else if (project.currentEmissions.scope1 === 0) {
    feedback.push('Scope 1: Zero baseline but non-zero target - review target');
  } else {
    const scope1Reduction = ((project.currentEmissions.scope1 - project.targetEmissions.scope1) / project.currentEmissions.scope1) * 100;
    if (scope1Reduction >= 42) {  // SBTi requires ~42% reduction by 2030 for 1.5°C
      scope1Aligned = true;
      feedback.push(`Scope 1 target (${scope1Reduction.toFixed(1)}% reduction) aligns with SBTi 1.5°C pathway`);
    } else if (scope1Reduction >= 25) {
      feedback.push(`Scope 1 target (${scope1Reduction.toFixed(1)}% reduction) aligns with well-below 2°C but not 1.5°C`);
    } else {
      feedback.push(`Scope 1 target (${scope1Reduction.toFixed(1)}% reduction) insufficient for SBTi alignment`);
    }
  }

  // Scope 2 Assessment
  const scope2Reduction = ((project.currentEmissions.scope2 - project.targetEmissions.scope2) / project.currentEmissions.scope2) * 100;
  if (scope2Reduction >= 42) {
    scope2Aligned = true;
    feedback.push(`Scope 2 target (${scope2Reduction.toFixed(1)}% reduction) aligns with SBTi requirements`);
  } else {
    feedback.push(`Scope 2 target (${scope2Reduction.toFixed(1)}% reduction) needs improvement for SBTi alignment`);
  }
  feedback.push('Note: SBTi V2 requires separate Scope 1 and Scope 2 targets');

  // Scope 3 Assessment
  if (project.currentEmissions.scope3 && project.targetEmissions.scope3) {
    const totalEmissions = project.currentEmissions.scope1 + project.currentEmissions.scope2 + project.currentEmissions.scope3;
    const scope3Percentage = (project.currentEmissions.scope3 / totalEmissions) * 100;

    if (scope3Percentage > 5) {
      scope3MaterialCategories.push('Material Scope 3 emissions identified');
      const scope3Reduction = ((project.currentEmissions.scope3 - project.targetEmissions.scope3) / project.currentEmissions.scope3) * 100;
      if (scope3Reduction >= 25) {
        scope3Aligned = true;
        feedback.push(`Scope 3 covers ${scope3Percentage.toFixed(1)}% of emissions and has ${scope3Reduction.toFixed(1)}% reduction target`);
      } else {
        feedback.push(`Scope 3 reduction target (${scope3Reduction.toFixed(1)}%) should be more ambitious`);
      }
    } else {
      feedback.push(`Scope 3 is ${scope3Percentage.toFixed(1)}% of total - may not require target under SBTi`);
    }
  } else {
    feedback.push('Scope 3 emissions not quantified - assess materiality');
  }

  // Supplier engagement
  const supplierEngagementRequired = project.sector === 'manufacturing' || project.sector === 'agriculture';
  if (supplierEngagementRequired) {
    feedback.push('Supplier engagement targets required: emission-intensive Tier 1 by 2030, all Tier 1 by 2050');
  }

  return {
    scope1Aligned,
    scope2Aligned,
    scope3Aligned,
    scope3MaterialCategories,
    targetMethodology: 'linear',  // Default
    supplierEngagementRequired,
    feedback
  };
}

export function assessParisAlignment(project: ProjectInput): ParisAlignment {
  const feedback: string[] = [];

  // Article 2.1(c) - Finance flow consistency
  const strategy = project.transitionStrategy.toLowerCase();
  const article2_1c_aligned = strategy.includes('paris') ||
    strategy.includes('net zero') ||
    strategy.includes('low-carbon') ||
    strategy.includes('1.5');

  if (article2_1c_aligned) {
    feedback.push('Project aligns with Article 2.1(c) - consistent with low-GHG development');
  } else {
    feedback.push('Strengthen alignment with Article 2.1(c) by referencing Paris-aligned transition');
  }

  // Article 4 - NDC alignment
  const article4_ndcAligned = strategy.includes('ndc') ||
    project.hasPublishedPlan ||
    (project.targetYear <= 2030 && article2_1c_aligned);

  if (article4_ndcAligned) {
    feedback.push('Project supports national NDC implementation (Article 4)');
  } else {
    feedback.push('Consider how project contributes to national NDC targets');
  }

  // Article 6 - Carbon markets
  const desc = project.description.toLowerCase();
  const article6_carbonMarket = desc.includes('carbon credit') ||
    desc.includes('itmo') ||
    desc.includes('carbon market') ||
    desc.includes('article 6');

  if (article6_carbonMarket) {
    feedback.push('Project may utilize Article 6 carbon market mechanisms');
  }

  // Article 9 - Climate finance
  const article9_climateFinance = true;  // DFI involvement = climate finance by definition
  feedback.push('DFI financing aligns with Article 9 climate finance provisions');

  // Article 13 - Transparency
  const article13_transparency = project.hasPublishedPlan || project.thirdPartyVerification;
  if (article13_transparency) {
    feedback.push('Project supports Article 13 transparency through published plans/verification');
  } else {
    feedback.push('Enhance Article 13 alignment with published plans and third-party verification');
  }

  return {
    article2_1c_aligned,
    article4_ndcAligned,
    article6_carbonMarket,
    article9_climateFinance,
    article13_transparency,
    feedback
  };
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getScope3Threshold(): number {
  return SBTI_V2.scope3.thresholds.mustInclude;
}

export function getScope2Deadline(): number {
  return SBTI_V2.scope2.lowCarbonElectricityDeadline;
}

export function getParisTemperatureGoal(): string {
  return PARIS_AGREEMENT.article2.goals['2.1a'].requirement;
}

export function getNDCCycle(): string {
  return PARIS_AGREEMENT.article4.provisions['4.9'];
}
