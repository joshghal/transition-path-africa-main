// Structure Advisor Engine
// Recommends blended finance structures and generates documentation checklists

import type {
  ProjectInput,
  DFIMatch,
  BlendedStructure,
  DocumentChecklist,
  DocumentItem
} from '../types/index.js';

import { getCountryProfile } from '../data/countries.js';
import { recommendBlendedStructure } from './dfiMatcher.js';

// ============================================
// BLENDED STRUCTURE GENERATION
// ============================================

export function generateBlendedStructure(project: ProjectInput, dfiMatches: DFIMatch[]): BlendedStructure {
  // If we have DFI matches, use the DFI matcher's recommendation
  if (dfiMatches.length > 0) {
    return recommendBlendedStructure(project, dfiMatches);
  }

  // Default structure without DFI matches
  const equityRatio = project.equityAmount / project.totalCost;
  const debtRatio = project.debtAmount / project.totalCost;

  return {
    seniorDebt: {
      percentage: Math.round(debtRatio * 70),
      sources: ['Commercial banks', 'Local banks'],
      estimatedRate: '8-12% USD'
    },
    subordinatedDebt: {
      percentage: Math.round(debtRatio * 30),
      sources: ['Development Finance Institutions']
    },
    equity: {
      percentage: Math.round(equityRatio * 100),
      sources: ['Project sponsor', 'Strategic investor']
    },
    diagram: generateDefaultDiagram(equityRatio, debtRatio)
  };
}

function generateDefaultDiagram(equityRatio: number, debtRatio: number): string {
  return `
┌─────────────────────────────────────┐
│       TYPICAL PROJECT STRUCTURE     │
├─────────────────────────────────────┤
│ Senior Debt    │ ${Math.round(debtRatio * 70).toString().padStart(3)}% │ Banks           │
│ Sub Debt/Mezz  │ ${Math.round(debtRatio * 30).toString().padStart(3)}% │ DFIs            │
│ Equity         │ ${Math.round(equityRatio * 100).toString().padStart(3)}% │ Sponsors        │
└─────────────────────────────────────┘
`;
}

// ============================================
// DOCUMENTATION CHECKLIST GENERATION
// ============================================

export function generateDocumentChecklist(project: ProjectInput, dfiMatches: DFIMatch[]): DocumentChecklist {
  const checklist: DocumentChecklist = {
    corporate: generateCorporateDocs(project),
    project: generateProjectDocs(project),
    financial: generateFinancialDocs(project),
    environmental: generateEnvironmentalDocs(project),
    transition: generateTransitionDocs(project),
    countrySpecific: generateCountrySpecificDocs(project)
  };

  // Add DFI-specific requirements
  addDFIRequirements(checklist, dfiMatches);

  return checklist;
}

function generateCorporateDocs(project: ProjectInput): DocumentItem[] {
  return [
    {
      name: 'Certificate of Incorporation',
      required: true,
      description: 'Current certificate of incorporation or equivalent'
    },
    {
      name: 'Memorandum and Articles of Association',
      required: true,
      description: 'M&A or equivalent constitutional documents'
    },
    {
      name: 'Board Resolutions',
      required: true,
      description: 'Authorizing the transaction and signing of facility documents'
    },
    {
      name: 'Shareholders Agreement',
      required: true,
      description: 'Current shareholders agreement and any amendments'
    },
    {
      name: 'Organizational Chart',
      required: true,
      description: 'Group structure showing all related entities'
    },
    {
      name: 'List of Directors and Officers',
      required: true,
      description: 'Current directors, officers, and authorized signatories'
    },
    {
      name: 'Good Standing Certificate',
      required: true,
      description: 'Certificate of good standing or compliance'
    },
    {
      name: 'Power of Attorney',
      required: false,
      description: 'If signing is delegated'
    }
  ];
}

function generateProjectDocs(project: ProjectInput): DocumentItem[] {
  const docs: DocumentItem[] = [
    {
      name: 'Information Memorandum',
      required: true,
      description: 'Comprehensive project description and investment case'
    },
    {
      name: 'Feasibility Study',
      required: true,
      description: 'Technical and economic feasibility assessment'
    },
    {
      name: 'Technical Reports',
      required: true,
      description: 'Engineering studies, resource assessments'
    },
    {
      name: 'Project Schedule',
      required: true,
      description: 'Construction timeline and key milestones'
    },
    {
      name: 'Land Rights Documentation',
      required: true,
      description: 'Title deeds, lease agreements, right of way'
    }
  ];

  // Sector-specific documents
  if (project.sector === 'energy') {
    docs.push(
      {
        name: 'Power Purchase Agreement (PPA)',
        required: true,
        description: 'Executed PPA with offtaker or Letter of Intent'
      },
      {
        name: 'Grid Connection Agreement',
        required: true,
        description: 'Agreement with grid operator for connection'
      },
      {
        name: 'Generation License',
        required: true,
        description: 'Power generation license from regulator'
      },
      {
        name: 'Resource Assessment',
        required: true,
        description: 'Solar irradiation/wind data/geothermal resource study'
      }
    );
  }

  if (project.sector === 'mining') {
    docs.push(
      {
        name: 'Mining License',
        required: true,
        description: 'Valid mining license/concession'
      },
      {
        name: 'Mineral Reserve Report',
        required: true,
        description: 'JORC/NI 43-101 compliant resource estimate'
      },
      {
        name: 'Mine Plan',
        required: true,
        description: 'Life of mine plan and production schedule'
      }
    );
  }

  return docs;
}

function generateFinancialDocs(project: ProjectInput): DocumentItem[] {
  return [
    {
      name: 'Historical Financial Statements',
      required: true,
      description: 'Audited financials for last 3 years (sponsor/existing operations)'
    },
    {
      name: 'Financial Model',
      required: true,
      description: 'Detailed project financial model with sensitivity analysis'
    },
    {
      name: 'Sources and Uses',
      required: true,
      description: 'Detailed breakdown of project costs and funding sources'
    },
    {
      name: 'Debt Sizing Analysis',
      required: true,
      description: 'Cash flow analysis supporting debt capacity'
    },
    {
      name: 'Equity Commitment Letter',
      required: true,
      description: 'Evidence of sponsor equity commitment'
    },
    {
      name: 'Construction Budget',
      required: true,
      description: 'Detailed construction cost breakdown'
    },
    {
      name: 'Operating Budget',
      required: true,
      description: 'Projected operating costs and revenues'
    },
    {
      name: 'Insurance Certificates',
      required: true,
      description: 'Evidence of insurance coverage'
    }
  ];
}

function generateEnvironmentalDocs(project: ProjectInput): DocumentItem[] {
  return [
    {
      name: 'Environmental & Social Impact Assessment (ESIA)',
      required: true,
      description: 'Full ESIA compliant with IFC Performance Standards'
    },
    {
      name: 'Environmental Permit',
      required: true,
      description: 'Approval from environmental authority'
    },
    {
      name: 'Environmental & Social Management Plan (ESMP)',
      required: true,
      description: 'Implementation plan for E&S mitigation measures'
    },
    {
      name: 'Stakeholder Engagement Plan',
      required: true,
      description: 'Community consultation and ongoing engagement plan'
    },
    {
      name: 'Resettlement Action Plan (if applicable)',
      required: false,
      description: 'Required if project involves physical or economic displacement'
    },
    {
      name: 'Biodiversity Assessment',
      required: false,
      description: 'Required if project in sensitive habitat'
    },
    {
      name: 'Gender Action Plan',
      required: false,
      description: 'Encouraged by many DFIs (e.g., 2X Challenge compliance)'
    },
    {
      name: 'Labor Management Plan',
      required: true,
      description: 'Aligned with ILO core labor standards'
    }
  ];
}

function generateTransitionDocs(project: ProjectInput): DocumentItem[] {
  return [
    {
      name: 'Entity-level Transition Strategy',
      required: true,
      description: 'Published company-wide transition plan aligned with Paris Agreement'
    },
    {
      name: 'Emissions Baseline Report',
      required: true,
      description: 'Verified Scope 1, 2, and 3 (if material) emissions baseline'
    },
    {
      name: 'Science-Based Target Documentation',
      required: true,
      description: 'SBTi validation letter or equivalent science-based target evidence'
    },
    {
      name: 'KPI/SPT Framework',
      required: true,
      description: 'Defined Key Performance Indicators and Sustainability Performance Targets'
    },
    {
      name: 'SPT Calibration Report',
      required: true,
      description: 'Independent assessment of SPT ambition level'
    },
    {
      name: 'Second Party Opinion (SPO)',
      required: true,
      description: 'Pre-issuance opinion on transition loan framework'
    },
    {
      name: 'Annual Transition Report Template',
      required: true,
      description: 'Template for annual reporting on SPT achievement'
    },
    {
      name: 'Verification Arrangements',
      required: true,
      description: 'Engagement with third-party verifier for annual KPI verification'
    }
  ];
}

function generateCountrySpecificDocs(project: ProjectInput): DocumentItem[] {
  const docs: DocumentItem[] = [];
  const countryProfile = getCountryProfile(project.country);

  if (!countryProfile) return docs;

  // Add country-specific requirements
  if (countryProfile.legalSystem === 'civil_law') {
    docs.push({
      name: 'Notarized Documents',
      required: true,
      description: 'Certain documents may require notarization under civil law',
      countrySpecific: [project.country]
    });
  }

  // South Africa specific
  if (project.country === 'south_africa') {
    docs.push(
      {
        name: 'B-BBEE Certificate',
        required: true,
        description: 'Broad-Based Black Economic Empowerment scorecard',
        countrySpecific: ['south_africa']
      },
      {
        name: 'Exchange Control Approval',
        required: false,
        description: 'May be required for certain cross-border transactions',
        countrySpecific: ['south_africa']
      }
    );
  }

  // Nigeria specific
  if (project.country === 'nigeria') {
    docs.push(
      {
        name: 'Nigerian Content Compliance',
        required: true,
        description: 'Evidence of local content compliance for oil & gas/power',
        countrySpecific: ['nigeria']
      },
      {
        name: 'NERC License',
        required: project.sector === 'energy',
        description: 'Nigerian Electricity Regulatory Commission license',
        countrySpecific: ['nigeria']
      }
    );
  }

  // Kenya specific
  if (project.country === 'kenya') {
    docs.push({
      name: 'NEMA Approval',
      required: true,
      description: 'National Environment Management Authority approval',
      countrySpecific: ['kenya']
    });
  }

  // Add relevant laws as reference
  if (countryProfile.relevantLaws.length > 0) {
    docs.push({
      name: 'Regulatory Compliance Checklist',
      required: true,
      description: `Compliance with: ${countryProfile.relevantLaws.slice(0, 3).join(', ')}`,
      countrySpecific: [project.country]
    });
  }

  return docs;
}

function addDFIRequirements(checklist: DocumentChecklist, dfiMatches: DFIMatch[]): void {
  // Add DFI-specific requirements to environmental docs
  for (const match of dfiMatches) {
    const dfi = match.dfi;

    // IFC Performance Standards requirement
    if (dfi.keyRequirements.some(r => r.includes('IFC Performance Standards'))) {
      const exists = checklist.environmental.some(d => d.name.includes('IFC'));
      if (!exists) {
        checklist.environmental.push({
          name: 'IFC Performance Standards Compliance Matrix',
          required: true,
          description: 'Gap analysis against IFC Performance Standards 1-8',
          dfiSpecific: [dfi.id]
        });
      }
    }

    // Gender requirements (BII 2X)
    if (dfi.id === 'bii') {
      checklist.environmental.push({
        name: '2X Challenge Eligibility Assessment',
        required: false,
        description: '51% women ownership OR 30% women leadership OR 30-50% women workforce',
        dfiSpecific: ['bii']
      });
    }

    // DFC requirements
    if (dfi.id === 'dfc') {
      checklist.corporate.push({
        name: 'US Nexus Documentation',
        required: true,
        description: 'Evidence of meaningful connection to US private sector',
        dfiSpecific: ['dfc']
      });
    }
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getRequiredDocumentCount(checklist: DocumentChecklist): number {
  let count = 0;
  Object.values(checklist).forEach((category: DocumentItem[]) => {
    count += category.filter((doc: DocumentItem) => doc.required).length;
  });
  return count;
}

export function getDocumentsByCategory(checklist: DocumentChecklist, category: keyof DocumentChecklist): DocumentItem[] {
  return checklist[category];
}

export function getMissingDocumentsSummary(checklist: DocumentChecklist): string {
  const categories = Object.keys(checklist) as (keyof DocumentChecklist)[];
  const counts = categories.map(cat => ({
    category: cat,
    required: checklist[cat].filter(d => d.required).length
  }));

  return counts.map(c => `${c.category}: ${c.required} required`).join(', ');
}
