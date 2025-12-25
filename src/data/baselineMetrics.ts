// Baseline Metrics Reference for TransitionPath Africa
// Sources: SBTi, IEA Net Zero, IPCC AR6, Industry Standards
// All emissions in tCO2e/year unless otherwise specified

import type { Sector } from '../types/index.js';

// ============================================
// STANDARD MEASUREMENT UNIT
// ============================================

export const STANDARD_EMISSIONS_UNIT = 'tCO2e/year';

export const UNIT_CONVERSIONS = {
  'kt': 1000,           // kilotonnes to tonnes
  'Mt': 1_000_000,      // megatonnes to tonnes
  'Gt': 1_000_000_000,  // gigatonnes to tonnes
  'kg': 0.001,          // kilograms to tonnes
};

// ============================================
// SBTI CROSS-SECTOR BENCHMARKS
// ============================================

export const SBTI_BENCHMARKS = {
  // Near-term targets (by 2030)
  nearTerm: {
    absoluteReduction_1_5C: 42,    // % reduction from base year
    absoluteReduction_WB2C: 25,    // % well-below 2°C
    absoluteReduction_2C: 12.3,    // % 2°C pathway
    annualReduction_1_5C: 4.2,     // % per year
    annualReduction_WB2C: 2.5,     // % per year
    economicIntensity: 7,          // % reduction per year in tCO2e/$ value added
  },

  // Long-term targets (by 2050)
  longTerm: {
    absoluteReduction: 90,         // % minimum reduction
    residualEmissions: 10,         // % maximum residual (for neutralization)
  },

  // Scope 2 electricity
  scope2Electricity: {
    renewableBy2025: 80,           // % renewable electricity
    renewableBy2030: 100,          // % renewable electricity
  },

  // Scope 3 threshold
  scope3Threshold: 5,              // Include if >5% of total emissions
};

// ============================================
// SECTOR-SPECIFIC BENCHMARKS
// ============================================

export interface SectorBenchmark {
  sector: Sector;
  metric: string;
  unit: string;
  current2024: number | string;      // Current global average or range
  target2030: number | string;       // 1.5°C aligned target
  target2050: number | string;       // Net-zero aligned target
  source: string;
  notes?: string;
}

export const SECTOR_BENCHMARKS: SectorBenchmark[] = [
  // POWER/ENERGY SECTOR
  {
    sector: 'energy',
    metric: 'Grid Emission Intensity',
    unit: 'gCO2/kWh',
    current2024: 450,                // Global average ~450 gCO2/kWh
    target2030: 138,                 // IEA NZE 2030 target
    target2050: 0,                   // Net-zero
    source: 'IEA Net Zero by 2050',
    notes: 'Africa average ~500 gCO2/kWh; target varies by country grid'
  },
  {
    sector: 'energy',
    metric: 'Renewable Share',
    unit: '%',
    current2024: 30,
    target2030: 60,                  // IEA NZE
    target2050: 90,
    source: 'IEA Net Zero by 2050'
  },
  {
    sector: 'energy',
    metric: 'Coal Phase-out (OECD)',
    unit: 'year',
    current2024: 'ongoing',
    target2030: 'complete',
    target2050: 'complete',
    source: 'SBTi Power Sector Standard'
  },
  {
    sector: 'energy',
    metric: 'Coal Phase-out (non-OECD)',
    unit: 'year',
    current2024: 'ongoing',
    target2030: 'no new unabated',
    target2050: 'complete',
    source: 'SBTi Power Sector Standard',
    notes: 'Non-OECD countries have until 2040 for full phase-out'
  },

  // MINING SECTOR
  {
    sector: 'mining',
    metric: 'Emissions Intensity (copper)',
    unit: 'tCO2e/tonne Cu',
    current2024: '2.5-4.0',
    target2030: '1.5-2.0',
    target2050: '<0.5',
    source: 'ICMM Climate Change Position Statement'
  },
  {
    sector: 'mining',
    metric: 'Emissions Intensity (gold)',
    unit: 'tCO2e/oz Au',
    current2024: '0.6-1.0',
    target2030: '0.3-0.5',
    target2050: '<0.1',
    source: 'World Gold Council'
  },
  {
    sector: 'mining',
    metric: 'Diesel Displacement',
    unit: '% fleet electric',
    current2024: 5,
    target2030: 30,
    target2050: 100,
    source: 'Mining industry roadmaps'
  },
  {
    sector: 'mining',
    metric: 'Renewable Energy Share',
    unit: '% of site energy',
    current2024: 15,
    target2030: 50,
    target2050: 100,
    source: 'ICMM'
  },

  // AGRICULTURE SECTOR
  {
    sector: 'agriculture',
    metric: 'Land-based Emissions',
    unit: 'tCO2e/hectare',
    current2024: '2-8',              // Varies widely by type
    target2030: '1.5-5',
    target2050: '<1',
    source: 'SBTi FLAG Guidance',
    notes: 'Highly variable by crop type and region'
  },
  {
    sector: 'agriculture',
    metric: 'Methane Reduction',
    unit: '% from baseline',
    current2024: 0,
    target2030: 30,                  // Global Methane Pledge
    target2050: 50,
    source: 'Global Methane Pledge'
  },
  {
    sector: 'agriculture',
    metric: 'Deforestation-free',
    unit: '% commodities',
    current2024: 30,
    target2030: 100,                 // EU EUDR requirement
    target2050: 100,
    source: 'EU Deforestation Regulation',
    notes: 'For forest-risk commodities (palm oil, soy, cocoa, coffee, beef, rubber, wood)'
  },
  {
    sector: 'agriculture',
    metric: 'Sustainable Land Use',
    unit: '% certified',
    current2024: 20,
    target2030: 50,
    target2050: 100,
    source: 'SBTi FLAG'
  },

  // TRANSPORT SECTOR
  {
    sector: 'transport',
    metric: 'Light Vehicle Intensity',
    unit: 'gCO2/km',
    current2024: 120,
    target2030: 60,                  // EU regulation
    target2050: 0,
    source: 'EU CO2 Standards',
    notes: 'Fleet average for new vehicles'
  },
  {
    sector: 'transport',
    metric: 'Heavy Vehicle Intensity',
    unit: 'gCO2/tkm',
    current2024: 80,
    target2030: 50,
    target2050: '<10',
    source: 'IEA Transport',
    notes: 'Per tonne-kilometer'
  },
  {
    sector: 'transport',
    metric: 'EV Share (light vehicles)',
    unit: '% of new sales',
    current2024: 18,
    target2030: 60,
    target2050: 100,
    source: 'IEA EV Outlook 2024'
  },
  {
    sector: 'transport',
    metric: 'Fleet Electrification',
    unit: '% of total fleet',
    current2024: 3,
    target2030: 20,
    target2050: 90,
    source: 'IEA Net Zero by 2050'
  },

  // MANUFACTURING SECTOR
  {
    sector: 'manufacturing',
    metric: 'Steel Intensity',
    unit: 'tCO2/tonne steel',
    current2024: 1.8,
    target2030: 1.2,
    target2050: '<0.2',
    source: 'SBTi Steel Sector',
    notes: 'Global average; varies by production method'
  },
  {
    sector: 'manufacturing',
    metric: 'Cement Intensity',
    unit: 'tCO2/tonne cement',
    current2024: 0.63,
    target2030: 0.46,
    target2050: '<0.1',
    source: 'SBTi Cement Sector',
    notes: 'Includes process emissions'
  },
  {
    sector: 'manufacturing',
    metric: 'Energy Efficiency',
    unit: '% improvement/year',
    current2024: 1,
    target2030: 4,
    target2050: 'maintained',
    source: 'IEA Industry'
  },
  {
    sector: 'manufacturing',
    metric: 'Renewable Heat',
    unit: '% of heat demand',
    current2024: 10,
    target2030: 25,
    target2050: 60,
    source: 'IEA Net Zero by 2050'
  }
];

// ============================================
// BASELINE YEAR GUIDANCE
// ============================================

export const BASELINE_GUIDANCE = {
  preferredYears: [2019, 2020, 2021, 2022],  // Pre-COVID or recent
  avoidYears: [2020],                         // COVID anomaly (unless it's higher)
  maxAge: 3,                                  // Baseline should be within 3 years
  requirements: [
    'Must be a representative operational year',
    'Should not be an anomalously high or low year',
    'Must include all material emission sources',
    'Should be third-party verified where possible',
    'Must use consistent methodology (GHG Protocol)'
  ]
};

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getSectorBenchmarks(sector: Sector): SectorBenchmark[] {
  return SECTOR_BENCHMARKS.filter(b => b.sector === sector);
}

export function getReductionRequirement(targetYear: number): number {
  if (targetYear <= 2030) {
    return SBTI_BENCHMARKS.nearTerm.absoluteReduction_1_5C;
  } else if (targetYear <= 2040) {
    return 70;  // Interpolated
  } else {
    return SBTI_BENCHMARKS.longTerm.absoluteReduction;
  }
}

export function isTargetAmbitious(
  currentEmissions: number,
  targetEmissions: number,
  targetYear: number,
  baseYear: number = 2024
): { ambitious: boolean; reduction: number; required: number; gap: number } {
  const yearsToTarget = targetYear - baseYear;
  const actualReduction = ((currentEmissions - targetEmissions) / currentEmissions) * 100;
  const requiredReduction = getReductionRequirement(targetYear);

  return {
    ambitious: actualReduction >= requiredReduction,
    reduction: actualReduction,
    required: requiredReduction,
    gap: requiredReduction - actualReduction
  };
}

export function validateEmissionsUnit(unit: string): boolean {
  const validUnits = [
    'tCO2e/year', 'tCO2e/yr', 'tCO2e',
    'tonnes CO2e', 'tonnes CO2', 't CO2e'
  ];
  return validUnits.some(u => unit.toLowerCase().includes(u.toLowerCase()));
}

export function convertToStandardUnit(value: number, fromUnit: string): number {
  const unitLower = fromUnit.toLowerCase();

  if (unitLower.includes('kt') || unitLower.includes('kilotonne')) {
    return value * 1000;
  }
  if (unitLower.includes('mt') || unitLower.includes('megatonne')) {
    return value * 1_000_000;
  }
  if (unitLower.includes('gt') || unitLower.includes('gigatonne')) {
    return value * 1_000_000_000;
  }
  if (unitLower.includes('kg')) {
    return value / 1000;
  }

  return value;  // Assume already in tonnes
}
