// LMA Transition Loan Guide Framework (October 2025)
// Source: Norton Rose Fulbright + LMA/APLMA/LSTA Transition Loans Guide

import type { LMAComponent, ProjectInput, CriterionResult } from '../types/index.js';

// ============================================
// LMA 5 CORE COMPONENTS
// ============================================

export const LMA_COMPONENTS: LMAComponent[] = [
  {
    id: 1,
    name: 'Entity-level Transition Strategy',
    description: 'Credible enterprise-wide plan aligned with science-based pathways',
    maxScore: 25,
    criteria: [
      {
        id: '1.1',
        description: 'Has a published transition strategy/plan',
        weight: 8,
        checkFn: (project: ProjectInput): CriterionResult => {
          if (project.hasPublishedPlan) {
            return { met: true, score: 8, feedback: 'Published transition plan exists' };
          }
          return { met: false, score: 0, feedback: 'No published transition plan - this is required for LMA eligibility' };
        }
      },
      {
        id: '1.2',
        description: 'Strategy aligned with Paris Agreement goals (1.5°C or well-below 2°C)',
        weight: 7,
        checkFn: (project: ProjectInput): CriterionResult => {
          const strategy = project.transitionStrategy.toLowerCase();
          const parisKeywords = ['paris', '1.5', '2 degree', 'net zero', 'net-zero', 'carbon neutral'];
          const hasParisAlignment = parisKeywords.some(kw => strategy.includes(kw));
          if (hasParisAlignment) {
            return { met: true, score: 7, feedback: 'Strategy references Paris-aligned goals' };
          }
          return { met: false, score: 2, feedback: 'Strategy should explicitly reference Paris Agreement alignment' };
        }
      },
      {
        id: '1.3',
        description: 'Covers economy-wide transition (not just project-level)',
        weight: 5,
        checkFn: (project: ProjectInput): CriterionResult => {
          const strategy = project.transitionStrategy.toLowerCase();
          const enterpriseKeywords = ['company-wide', 'enterprise', 'corporate', 'organization', 'entity-level', 'all operations'];
          const hasEnterpriseScope = enterpriseKeywords.some(kw => strategy.includes(kw));
          if (hasEnterpriseScope) {
            return { met: true, score: 5, feedback: 'Strategy add resses entity-wide transition' };
          }
          return { met: false, score: 1, feedback: 'Strategy should address entity-wide transition, not just this project' };
        }
      },
      {
        id: '1.4',
        description: 'Third-party verification of strategy',
        weight: 5,
        checkFn: (project: ProjectInput): CriterionResult => {
          if (project.thirdPartyVerification) {
            return { met: true, score: 5, feedback: 'Third-party verification in place' };
          }
          return { met: false, score: 0, feedback: 'Third-party verification strongly recommended for credibility' };
        }
      }
    ]
  },
  {
    id: 2,
    name: 'Use of Proceeds',
    description: 'Exclusively for eligible transition projects with quantifiable emissions reductions',
    maxScore: 25,
    criteria: [
      {
        id: '2.1',
        description: 'Proceeds used exclusively for eligible transition activities',
        weight: 10,
        checkFn: (project: ProjectInput): CriterionResult => {
          // Check if project type and description indicate transition activity
          const desc = project.description.toLowerCase();
          const transitionKeywords = ['renewable', 'clean', 'decarboniz', 'efficiency', 'electrif', 'transition', 'low-carbon', 'green'];
          const hasTransitionUse = transitionKeywords.some(kw => desc.includes(kw));
          if (hasTransitionUse) {
            return { met: true, score: 10, feedback: 'Proceeds targeted at eligible transition activities' };
          }
          return { met: false, score: 3, feedback: 'Clarify how proceeds will fund transition activities' };
        }
      },
      {
        id: '2.2',
        description: 'Quantifiable emissions reductions expected',
        weight: 8,
        checkFn: (project: ProjectInput): CriterionResult => {
          const currentTotal = project.currentEmissions.scope1 + project.currentEmissions.scope2 + (project.currentEmissions.scope3 || 0);
          const targetTotal = project.targetEmissions.scope1 + project.targetEmissions.scope2 + (project.targetEmissions.scope3 || 0);
          const reduction = ((currentTotal - targetTotal) / currentTotal) * 100;

          if (reduction >= 30) {
            return { met: true, score: 8, feedback: `Significant emissions reduction of ${reduction.toFixed(1)}% projected` };
          } else if (reduction > 0) {
            return { met: true, score: 5, feedback: `Modest emissions reduction of ${reduction.toFixed(1)}% - consider more ambitious targets` };
          }
          return { met: false, score: 0, feedback: 'No quantifiable emissions reduction identified' };
        }
      },
      {
        id: '2.3',
        description: 'Avoids lock-in of carbon-intensive assets',
        weight: 7,
        checkFn: (project: ProjectInput): CriterionResult => {
          const desc = project.description.toLowerCase();
          const lockInRisks = ['coal', 'new fossil', 'expand oil', 'expand gas', 'diesel'];
          const hasLockInRisk = lockInRisks.some(kw => desc.includes(kw));

          if (hasLockInRisk) {
            return { met: false, score: 0, feedback: 'Potential carbon lock-in risk identified - review carefully' };
          }
          return { met: true, score: 7, feedback: 'No obvious carbon lock-in risks identified' };
        }
      }
    ]
  },
  {
    id: 3,
    name: 'Project Evaluation & Selection',
    description: 'Clear criteria, governance, alignment with sectoral pathways',
    maxScore: 20,
    criteria: [
      {
        id: '3.1',
        description: 'Clear project selection criteria defined',
        weight: 7,
        checkFn: (project: ProjectInput): CriterionResult => {
          // Check for specificity in project description
          const hasSpecificCriteria = project.projectType.length > 5 && project.description.length > 100;
          if (hasSpecificCriteria) {
            return { met: true, score: 7, feedback: 'Project criteria appear well-defined' };
          }
          return { met: false, score: 2, feedback: 'Provide more specific project selection criteria' };
        }
      },
      {
        id: '3.2',
        description: 'Aligned with sectoral decarbonization pathway',
        weight: 7,
        checkFn: (project: ProjectInput): CriterionResult => {
          // Sector alignment check based on sector type
          const sectorPathways: Record<string, string[]> = {
            energy: ['renewable', 'solar', 'wind', 'geothermal', 'hydro', 'storage', 'grid'],
            mining: ['efficiency', 'electric', 'renewable power', 'tailings'],
            agriculture: ['sustainable', 'organic', 'methane', 'deforestation-free'],
            transport: ['electric', 'ev', 'hybrid', 'rail', 'public transit'],
            manufacturing: ['efficiency', 'electrification', 'process', 'circular']
          };

          const pathwayKeywords = sectorPathways[project.sector] || [];
          const desc = project.description.toLowerCase();
          const hasPathwayAlignment = pathwayKeywords.some(kw => desc.includes(kw));

          if (hasPathwayAlignment) {
            return { met: true, score: 7, feedback: `Project aligns with ${project.sector} sector decarbonization pathway` };
          }
          return { met: false, score: 2, feedback: `Demonstrate alignment with ${project.sector} sector pathway` };
        }
      },
      {
        id: '3.3',
        description: 'Governance structure for project selection',
        weight: 6,
        checkFn: (_project: ProjectInput): CriterionResult => {
          // Default partial score - would need more info
          return { met: true, score: 4, feedback: 'Governance structure should be documented' };
        }
      }
    ]
  },
  {
    id: 4,
    name: 'Management of Proceeds',
    description: 'Tracking via dedicated accounts, disclosure of unallocated balances',
    maxScore: 15,
    criteria: [
      {
        id: '4.1',
        description: 'Dedicated account or tracking system for proceeds',
        weight: 8,
        checkFn: (_project: ProjectInput): CriterionResult => {
          // Default partial score - operational requirement
          return { met: true, score: 5, feedback: 'Establish dedicated account for proceeds tracking' };
        }
      },
      {
        id: '4.2',
        description: 'Process for managing unallocated proceeds',
        weight: 7,
        checkFn: (_project: ProjectInput): CriterionResult => {
          return { met: true, score: 4, feedback: 'Define policy for temporary investment of unallocated proceeds' };
        }
      }
    ]
  },
  {
    id: 5,
    name: 'Reporting',
    description: 'Annual disclosure of allocations and expected/achieved impact',
    maxScore: 15,
    criteria: [
      {
        id: '5.1',
        description: 'Commitment to annual reporting',
        weight: 6,
        checkFn: (_project: ProjectInput): CriterionResult => {
          return { met: true, score: 4, feedback: 'Commit to annual allocation and impact reporting' };
        }
      },
      {
        id: '5.2',
        description: 'Will report on expected and achieved emissions reductions',
        weight: 5,
        checkFn: (project: ProjectInput): CriterionResult => {
          const hasQuantifiedTargets = project.targetEmissions.scope1 > 0 || project.targetEmissions.scope2 > 0;
          if (hasQuantifiedTargets) {
            return { met: true, score: 5, feedback: 'Quantified targets enable impact reporting' };
          }
          return { met: false, score: 1, feedback: 'Set quantified targets to enable impact measurement' };
        }
      },
      {
        id: '5.3',
        description: 'External review/verification of reports',
        weight: 4,
        checkFn: (project: ProjectInput): CriterionResult => {
          if (project.thirdPartyVerification) {
            return { met: true, score: 4, feedback: 'Third-party verification of reports planned' };
          }
          return { met: false, score: 1, feedback: 'Consider third-party verification of annual reports' };
        }
      }
    ]
  }
];

// ============================================
// LMA 3 KEY PRINCIPLES
// ============================================

export const LMA_PRINCIPLES = [
  {
    id: 1,
    name: 'Paris Alignment',
    description: 'Objectives aligned with economy-wide, Paris-aligned transition',
    checkFn: (project: ProjectInput): boolean => {
      const strategy = project.transitionStrategy.toLowerCase();
      return strategy.includes('paris') || strategy.includes('1.5') || strategy.includes('1.5') || strategy.includes('net zero') || strategy.includes('net-zero');
    }
  },
  {
    id: 2,
    name: 'Avoid Lock-ins',
    description: 'Avoid lock-ins of carbon-intensive assets',
    checkFn: (project: ProjectInput): boolean => {
      const desc = project.description.toLowerCase();
      const lockInRisks = ['new coal', 'coal expansion', 'new fossil', 'expand oil', 'coal', 'fossil', 'oil'];
      return !lockInRisks.some(risk => desc.includes(risk));
    }
  },
  {
    id: 3,
    name: 'Science-Based Benchmarks',
    description: 'Benchmark against science-based pathways where available',
    checkFn: (project: ProjectInput): boolean => {
      const strategy = project.transitionStrategy.toLowerCase();
      return strategy.includes('sbti') || strategy.includes('science-based') || strategy.includes('ipcc');
    }
  }
];

// ============================================
// ACCEPTABLE KPI PROXIES (per LMA Guide)
// ============================================

export const ACCEPTABLE_KPI_PROXIES = [
  {
    id: 'capex',
    name: 'Low-carbon capex allocations',
    description: 'Percentage of capital expenditure on low-carbon assets',
    applicableSectors: ['energy', 'mining', 'manufacturing', 'transport']
  },
  {
    id: 'rd',
    name: 'R&D investments',
    description: 'Investment in clean technology R&D',
    applicableSectors: ['energy', 'manufacturing']
  },
  {
    id: 'intensity',
    name: 'Product/physical carbon intensity',
    description: 'CO2e per unit of product or service',
    applicableSectors: ['mining', 'manufacturing', 'agriculture']
  },
  {
    id: 'decommission',
    name: 'Decommissioning timelines',
    description: 'Timeline for phasing out high-emitting assets',
    applicableSectors: ['energy', 'mining']
  }
];

// ============================================
// SPT REQUIREMENTS
// ============================================

export const SPT_REQUIREMENTS = {
  aboveBau: 'SPTs must exceed business-as-usual trajectories',
  aboveRegulatory: 'SPTs must exceed regulatory requirements',
  scienceBased: 'Foundation in science-based or policy benchmarks',
  governance: 'Rigorous governance structures for target-setting',
  transparency: 'Transparent reporting and independent verification'
};

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getComponentById(id: number): LMAComponent | undefined {
  return LMA_COMPONENTS.find(c => c.id === id);
}

export function getTotalMaxScore(): number {
  return LMA_COMPONENTS.reduce((sum, c) => sum + c.maxScore, 0);
}

export function getEligibilityThresholds() {
  return {
    eligible: 80,      // 80-100: Fully transition-eligible
    partial: 60,       // 60-79: Partially eligible
    ineligible: 0      // <60: Not eligible
  };
}
