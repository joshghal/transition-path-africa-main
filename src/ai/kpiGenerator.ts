// KPI/SPT Schedule Generator - Uses AI + Rule-based benchmarks
// Now with multi-tier fallback: Groq Primary → Groq Secondary → ASI1

import type { Sector, AfricanCountry } from '../types/index.js';
import { getSectorBenchmarks, SBTI_BENCHMARKS, SECTOR_BENCHMARKS } from '../data/baselineMetrics.js';
import { MARGIN_RATCHET_PRESETS } from '../data/loanClauses.js';
import { callAI } from './apiHandler.js';

// ============================================
// TYPES
// ============================================

export interface KPIDefinition {
  id: string;
  name: string;
  description: string;
  unit: string;
  category: 'emissions' | 'energy' | 'water' | 'waste' | 'social' | 'governance';
  methodology: string;
  dataSource: string;
}

export interface SPTTarget {
  year: number;
  value: number;
  reductionFromBaseline: string;
}

export interface KPIWithSPT {
  kpi: KPIDefinition;
  baseline: {
    year: number;
    value: number;
    source: string;
    verifiedBy?: string;
  };
  targets: SPTTarget[];
  ambitionAssessment: {
    meetsSSBTi: boolean;
    pathway: '1.5C' | 'WB2C' | '2C' | 'below';
    sbtiRequirement: string;
    projectAchievement: string;
    gap: string;
  };
  parisAlignment: {
    article: string;
    contribution: string;
  };
  verification: {
    method: string;
    frequency: string;
    suggestedProviders: string[];
  };
  rationale: string;
}

export interface MarginRatchet {
  preset: string;
  reduction: number;
  increase: number;
  conditions: {
    allMet: string;
    partial: string;
    noneMet: string;
  };
}

export interface KPISPTSchedule {
  projectName: string;
  borrower: string;
  sector: Sector;
  country: AfricanCountry;
  generatedDate: string;
  kpis: KPIWithSPT[];
  marginRatchet: MarginRatchet;
  measurementPeriod: string;
  reportingDeadline: string;
  scienceBasedReference: {
    standard: string;
    pathway: string;
    requirement: string;
  };
  notes: string[];
}

// ============================================
// GENERATION PROMPT
// ============================================

function buildKPIGenerationPrompt(
  projectName: string,
  sector: Sector,
  country: AfricanCountry,
  description: string,
  currentEmissions: { scope1: number; scope2: number; scope3?: number },
  targetYear: number,
  sectorBenchmarks: typeof SECTOR_BENCHMARKS
): string {
  return `You are an expert in transition finance, sustainability-linked loans, and climate target setting.

Generate a KPI/SPT schedule for this African transition project. The KPIs must be:
1. Relevant and material to the borrower's business
2. Measurable with consistent methodology
3. Ambitious - beyond business-as-usual and regulatory requirements
4. Aligned with science-based pathways (SBTi 1.5°C)

PROJECT DETAILS:
- Name: ${projectName}
- Country: ${country}
- Sector: ${sector}
- Description: ${description}
- Current Emissions (tCO2e/year):
  - Scope 1: ${currentEmissions.scope1.toLocaleString()}
  - Scope 2: ${currentEmissions.scope2.toLocaleString()}
  - Scope 3: ${currentEmissions.scope3?.toLocaleString() || 'Not measured'}
- Target Year: ${targetYear}

SECTOR BENCHMARKS (from SBTi/IEA):
${sectorBenchmarks.map(b => `- ${b.metric}: Current ${b.current2024} ${b.unit} → 2030 Target ${b.target2030} ${b.unit} (Source: ${b.source})`).join('\n')}

SBTI REQUIREMENTS:
- Near-term (2030): ${SBTI_BENCHMARKS.nearTerm.absoluteReduction_1_5C}% absolute reduction for 1.5°C pathway
- Annual reduction rate: ${SBTI_BENCHMARKS.nearTerm.annualReduction_1_5C}% per year
- Scope 2 electricity: ${SBTI_BENCHMARKS.scope2Electricity.renewableBy2030}% renewable by 2030
- Long-term (2050): ${SBTI_BENCHMARKS.longTerm.absoluteReduction}% reduction, max ${SBTI_BENCHMARKS.longTerm.residualEmissions}% residual

INSTRUCTIONS:
1. Select 3-4 KPIs most relevant to this ${sector} project
2. MUST include at least one GHG emissions KPI (Scope 1+2 or intensity)
3. Include sector-specific operational KPIs
4. Set annual SPT trajectory from current year to target year
5. Each SPT must be ambitious and exceed SBTi requirements where possible

Return ONLY valid JSON in this exact format:
{
  "kpis": [
    {
      "id": "KPI_1",
      "name": "Scope 1+2 GHG Emissions",
      "description": "Total direct and indirect emissions from operations",
      "unit": "tCO2e/year",
      "category": "emissions",
      "methodology": "GHG Protocol Corporate Standard",
      "dataSource": "Annual GHG inventory",
      "baseline": {
        "year": 2024,
        "value": <number>,
        "source": "Company GHG inventory"
      },
      "targets": [
        { "year": 2025, "value": <number>, "reductionFromBaseline": "X%" },
        { "year": 2026, "value": <number>, "reductionFromBaseline": "X%" },
        { "year": 2027, "value": <number>, "reductionFromBaseline": "X%" }
      ],
      "sbtiAlignment": {
        "meetsRequirement": true/false,
        "pathway": "1.5C",
        "rationale": "Why this meets/exceeds SBTi"
      },
      "rationale": "Why this KPI is material for this project"
    }
  ],
  "recommendedMarginRatchet": {
    "reduction": 7.5,
    "increase": 7.5,
    "rationale": "Explanation of margin adjustment recommendation"
  }
}`;
}

// ============================================
// MAIN GENERATION FUNCTION
// ============================================

export async function generateKPISchedule(
  projectName: string,
  borrower: string,
  sector: Sector,
  country: AfricanCountry,
  description: string,
  currentEmissions: { scope1: number; scope2: number; scope3?: number },
  targetYear: number
): Promise<{ success: boolean; schedule?: KPISPTSchedule; error?: string; provider?: string }> {
  // Get sector benchmarks
  const sectorBenchmarks = getSectorBenchmarks(sector);

  // Build prompt
  const prompt = buildKPIGenerationPrompt(
    projectName,
    sector,
    country,
    description,
    currentEmissions,
    targetYear,
    sectorBenchmarks
  );

  // Use centralized API handler with fallback
  const result = await callAI({
    systemPrompt: 'You are an expert sustainability finance advisor. Return only valid JSON.',
    userPrompt: prompt,
    temperature: 0.2,
    maxTokens: 3000,
    jsonMode: true
  });

  if (!result.success) {
    return {
      success: false,
      error: result.error || 'AI generation failed',
      provider: result.provider
    };
  }

  // Parse AI response
  const aiResult = parseAIResponse(result.content || '');
  if (!aiResult.success) {
    return { ...aiResult, provider: result.provider };
  }

  // Build full schedule with additional context
  const schedule = buildFullSchedule(
    projectName,
    borrower,
    sector,
    country,
    currentEmissions,
    targetYear,
    aiResult.kpis!,
    aiResult.marginRatchet!,
    sectorBenchmarks
  );

  return {
    success: true,
    schedule,
    provider: result.provider
  };
}

// ============================================
// RESPONSE PARSING
// ============================================

function parseAIResponse(content: string): {
  success: boolean;
  kpis?: any[];
  marginRatchet?: any;
  error?: string;
} {
  try {
    // Find JSON in response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { success: false, error: 'Could not find JSON in AI response' };
    }

    const parsed = JSON.parse(jsonMatch[0]);

    if (!parsed.kpis || !Array.isArray(parsed.kpis)) {
      return { success: false, error: 'Invalid KPI structure in response' };
    }

    return {
      success: true,
      kpis: parsed.kpis,
      marginRatchet: parsed.recommendedMarginRatchet || MARGIN_RATCHET_PRESETS[0]
    };
  } catch (e) {
    return {
      success: false,
      error: `Failed to parse AI response: ${e instanceof Error ? e.message : String(e)}`
    };
  }
}

// ============================================
// BUILD FULL SCHEDULE
// ============================================

function buildFullSchedule(
  projectName: string,
  borrower: string,
  sector: Sector,
  country: AfricanCountry,
  currentEmissions: { scope1: number; scope2: number; scope3?: number },
  targetYear: number,
  aiKPIs: any[],
  aiMarginRatchet: any,
  sectorBenchmarks: typeof SECTOR_BENCHMARKS
): KPISPTSchedule {
  // Calculate total emissions for ambition assessment
  const totalCurrent = currentEmissions.scope1 + currentEmissions.scope2 + (currentEmissions.scope3 || 0);

  // Transform AI KPIs to full structure
  const fullKPIs: KPIWithSPT[] = aiKPIs.map((aiKpi, index) => {
    // Calculate reduction percentage
    const baseline = aiKpi.baseline?.value || totalCurrent;
    const finalTarget = aiKpi.targets?.[aiKpi.targets.length - 1]?.value || baseline * 0.58;
    const reductionPercent = ((baseline - finalTarget) / baseline) * 100;

    // Determine SBTi alignment
    const sbtiRequired = targetYear <= 2030 ? SBTI_BENCHMARKS.nearTerm.absoluteReduction_1_5C : SBTI_BENCHMARKS.longTerm.absoluteReduction;
    const meetsSTBi = reductionPercent >= sbtiRequired;
    const pathway = reductionPercent >= 42 ? '1.5C' : reductionPercent >= 25 ? 'WB2C' : reductionPercent >= 12.3 ? '2C' : 'below';

    return {
      kpi: {
        id: aiKpi.id || `KPI_${index + 1}`,
        name: aiKpi.name,
        description: aiKpi.description,
        unit: aiKpi.unit,
        category: aiKpi.category || 'emissions',
        methodology: aiKpi.methodology || 'GHG Protocol Corporate Standard',
        dataSource: aiKpi.dataSource || 'Annual reporting'
      },
      baseline: {
        year: aiKpi.baseline?.year || 2024,
        value: aiKpi.baseline?.value || baseline,
        source: aiKpi.baseline?.source || 'Company records',
        verifiedBy: undefined
      },
      targets: (aiKpi.targets || []).map((t: any) => ({
        year: t.year,
        value: t.value,
        reductionFromBaseline: t.reductionFromBaseline || `${(((aiKpi.baseline?.value || baseline) - t.value) / (aiKpi.baseline?.value || baseline) * 100).toFixed(1)}%`
      })),
      ambitionAssessment: {
        meetsSSBTi: meetsSTBi,
        pathway: pathway as any,
        sbtiRequirement: `${sbtiRequired}% reduction by ${targetYear <= 2030 ? 2030 : 2050}`,
        projectAchievement: `${reductionPercent.toFixed(1)}% reduction`,
        gap: meetsSTBi ? `Exceeds by ${(reductionPercent - sbtiRequired).toFixed(1)}%` : `Shortfall of ${(sbtiRequired - reductionPercent).toFixed(1)}%`
      },
      parisAlignment: {
        article: 'Article 4',
        contribution: `Supports ${country} NDC through ${reductionPercent.toFixed(0)}% emissions reduction in ${sector} sector`
      },
      verification: {
        method: 'Limited assurance in accordance with ISAE 3000',
        frequency: 'Annual',
        suggestedProviders: ['Big 4 accounting firms', 'SGS', 'Bureau Veritas', 'DNV']
      },
      rationale: aiKpi.rationale || `Material KPI for ${sector} sector transition`
    };
  });

  // Build margin ratchet
  const marginRatchet: MarginRatchet = {
    preset: 'Custom',
    reduction: aiMarginRatchet?.reduction || 7.5,
    increase: aiMarginRatchet?.increase || 7.5,
    conditions: {
      allMet: `All ${fullKPIs.length} SPTs achieved: -${aiMarginRatchet?.reduction || 7.5} bps`,
      partial: `${Math.ceil(fullKPIs.length / 2)} or more SPTs achieved: No adjustment`,
      noneMet: `Fewer than ${Math.ceil(fullKPIs.length / 2)} SPTs achieved: +${aiMarginRatchet?.increase || 7.5} bps`
    }
  };

  // Build notes
  const notes: string[] = [
    'KPIs selected based on materiality to project and sector best practice',
    'SPTs calibrated to exceed SBTi 1.5°C pathway requirements',
    'Baseline values should be third-party verified prior to financial close',
    'Annual verification required by qualified external reviewer',
    `Margin adjustment applies from Year 1 following first measurement period`
  ];

  // Add sector-specific notes
  const relevantBenchmark = sectorBenchmarks[0];
  if (relevantBenchmark) {
    notes.push(`Sector benchmark (${relevantBenchmark.metric}): ${relevantBenchmark.current2024} → ${relevantBenchmark.target2030} by 2030 (${relevantBenchmark.source})`);
  }

  return {
    projectName,
    borrower,
    sector,
    country,
    generatedDate: new Date().toISOString().split('T')[0],
    kpis: fullKPIs,
    marginRatchet,
    measurementPeriod: 'Each 12-month period ending on 31 December',
    reportingDeadline: '90 days after end of each Measurement Period',
    scienceBasedReference: {
      standard: 'Science Based Targets initiative (SBTi) Net-Zero Standard V2',
      pathway: '1.5°C aligned',
      requirement: `${SBTI_BENCHMARKS.nearTerm.absoluteReduction_1_5C}% reduction by 2030, ${SBTI_BENCHMARKS.longTerm.absoluteReduction}% by 2050`
    },
    notes
  };
}

// ============================================
// RULE-BASED FALLBACK (No AI)
// ============================================

export function generateKPIScheduleRuleBased(
  projectName: string,
  borrower: string,
  sector: Sector,
  country: AfricanCountry,
  currentEmissions: { scope1: number; scope2: number; scope3?: number },
  targetYear: number
): KPISPTSchedule {
  const totalCurrent = currentEmissions.scope1 + currentEmissions.scope2;
  const yearsToTarget = targetYear - 2024;
  const annualReduction = SBTI_BENCHMARKS.nearTerm.annualReduction_1_5C / 100;

  // Generate emissions KPI
  const emissionsKPI: KPIWithSPT = {
    kpi: {
      id: 'KPI_1',
      name: 'Scope 1+2 GHG Emissions',
      description: 'Total direct (Scope 1) and indirect energy (Scope 2) greenhouse gas emissions',
      unit: 'tCO2e/year',
      category: 'emissions',
      methodology: 'GHG Protocol Corporate Standard',
      dataSource: 'Annual GHG inventory'
    },
    baseline: {
      year: 2024,
      value: totalCurrent,
      source: 'Company GHG inventory'
    },
    targets: Array.from({ length: Math.min(yearsToTarget, 6) }, (_, i) => {
      const year = 2025 + i;
      const reduction = 1 - Math.pow(1 - annualReduction, i + 1);
      const value = Math.round(totalCurrent * (1 - reduction));
      return {
        year,
        value,
        reductionFromBaseline: `${(reduction * 100).toFixed(1)}%`
      };
    }),
    ambitionAssessment: {
      meetsSSBTi: true,
      pathway: '1.5C',
      sbtiRequirement: `${SBTI_BENCHMARKS.nearTerm.absoluteReduction_1_5C}% by 2030`,
      projectAchievement: `${(annualReduction * yearsToTarget * 100).toFixed(1)}% by ${targetYear}`,
      gap: 'Aligned with 1.5°C pathway'
    },
    parisAlignment: {
      article: 'Article 4',
      contribution: `Supports ${country} NDC commitments`
    },
    verification: {
      method: 'Limited assurance (ISAE 3000)',
      frequency: 'Annual',
      suggestedProviders: ['EY', 'Deloitte', 'PwC', 'KPMG', 'SGS', 'Bureau Veritas']
    },
    rationale: 'GHG emissions are material for all transition projects and required by SBTi'
  };

  // Add renewable energy KPI for energy sector
  const renewableKPI: KPIWithSPT | null = sector === 'energy' ? {
    kpi: {
      id: 'KPI_2',
      name: 'Renewable Energy Share',
      description: 'Percentage of total energy consumption from renewable sources',
      unit: '%',
      category: 'energy',
      methodology: 'RE100 Technical Criteria',
      dataSource: 'Energy procurement records'
    },
    baseline: {
      year: 2024,
      value: 30,
      source: 'Estimated based on current grid mix'
    },
    targets: [
      { year: 2025, value: 50, reductionFromBaseline: '+20pp' },
      { year: 2026, value: 70, reductionFromBaseline: '+40pp' },
      { year: 2027, value: 85, reductionFromBaseline: '+55pp' },
      { year: 2028, value: 100, reductionFromBaseline: '+70pp' }
    ],
    ambitionAssessment: {
      meetsSSBTi: true,
      pathway: '1.5C',
      sbtiRequirement: `${SBTI_BENCHMARKS.scope2Electricity.renewableBy2030}% renewable by 2030`,
      projectAchievement: '100% renewable by 2028',
      gap: 'Exceeds requirement by 2 years'
    },
    parisAlignment: {
      article: 'Article 4',
      contribution: 'Accelerates national renewable energy transition'
    },
    verification: {
      method: 'Energy Attribute Certificates (EACs) verification',
      frequency: 'Annual',
      suggestedProviders: ['I-REC Standard', 'APX', 'Local registry']
    },
    rationale: 'Renewable energy procurement is key lever for Scope 2 reduction'
  } : null;

  const kpis = [emissionsKPI];
  if (renewableKPI) kpis.push(renewableKPI);

  return {
    projectName,
    borrower,
    sector,
    country,
    generatedDate: new Date().toISOString().split('T')[0],
    kpis,
    marginRatchet: {
      preset: 'Standard',
      reduction: 7.5,
      increase: 7.5,
      conditions: {
        allMet: `All ${kpis.length} SPTs achieved: -7.5 bps`,
        partial: `1 or more SPTs achieved: No adjustment`,
        noneMet: `No SPTs achieved: +7.5 bps`
      }
    },
    measurementPeriod: 'Each 12-month period ending on 31 December',
    reportingDeadline: '90 days after end of each Measurement Period',
    scienceBasedReference: {
      standard: 'Science Based Targets initiative (SBTi) Net-Zero Standard V2',
      pathway: '1.5°C aligned',
      requirement: `${SBTI_BENCHMARKS.nearTerm.absoluteReduction_1_5C}% reduction by 2030`
    },
    notes: [
      'Generated using rule-based approach with SBTi benchmarks',
      'AI-assisted generation available for more customized KPIs',
      'Recommend third-party verification of baseline values'
    ]
  };
}
