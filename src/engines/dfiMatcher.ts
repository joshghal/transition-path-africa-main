// DFI Matcher Engine
// Matches projects with appropriate Development Finance Institutions

import type {
  ProjectInput,
  DFI,
  DFIMatch,
  BlendedStructure
} from '../types/index.js';

import { DFI_DATABASE, getMatchingDFIs } from '../data/dfis.js';
import { getCountryProfile } from '../data/countries.js';

// ============================================
// MAIN DFI MATCHING FUNCTION
// ============================================

export function matchDFIs(project: ProjectInput): DFIMatch[] {
  // Get initially matching DFIs
  const potentialDFIs = getMatchingDFIs(project.country, project.sector, project.totalCost);

  // Score and rank each DFI
  const matches: DFIMatch[] = potentialDFIs.map(dfi => scoreDFIMatch(dfi, project));

  // Sort by match score
  matches.sort((a, b) => b.matchScore - a.matchScore);

  // Return top matches (typically 3-5)
  return matches.slice(0, 5);
}

// ============================================
// DFI SCORING LOGIC
// ============================================

function scoreDFIMatch(dfi: DFI, project: ProjectInput): DFIMatch {
  let score = 0;
  const reasons: string[] = [];
  const concerns: string[] = [];

  // 1. Country match (25 points)
  if (dfi.eligibleCountries === 'all' || dfi.eligibleCountries.includes(project.country)) {
    score += 25;
    reasons.push(`Active in ${project.country}`);
  }

  // 2. Sector match (25 points)
  if (dfi.eligibleSectors === 'all' || dfi.eligibleSectors.includes(project.sector)) {
    score += 25;
    reasons.push(`Funds ${project.sector} sector`);
  }

  // 3. Size match (20 points)
  const sizeScore = scoreSizeMatch(dfi, project.totalCost);
  score += sizeScore.points;
  if (sizeScore.reason) reasons.push(sizeScore.reason);
  if (sizeScore.concern) concerns.push(sizeScore.concern);

  // 4. Climate/transition focus (15 points)
  if (dfi.climateTarget) {
    score += 15;
    reasons.push(`Climate commitment: ${dfi.climateTarget}`);
  }

  // 5. Special programs match (15 points)
  const programScore = scoreSpecialPrograms(dfi, project);
  score += programScore.points;
  if (programScore.reason) reasons.push(programScore.reason);

  // Determine recommended role
  const role = determineRole(dfi, project);

  // Estimate size
  const estimatedSize = estimateDFIContribution(dfi, project);

  return {
    dfi,
    matchScore: Math.min(100, score),
    matchReasons: reasons,
    concerns,
    recommendedRole: role,
    estimatedSize
  };
}

function scoreSizeMatch(dfi: DFI, projectSize: number): { points: number; reason?: string; concern?: string } {
  // Check minimum
  if (dfi.minSize && projectSize < dfi.minSize) {
    return {
      points: 0,
      concern: `Project size ($${(projectSize / 1_000_000).toFixed(1)}M) below DFI minimum ($${(dfi.minSize / 1_000_000).toFixed(1)}M)`
    };
  }

  // Check if size is in sweet spot
  if (dfi.minSize && dfi.maxSize) {
    if (projectSize >= dfi.minSize && projectSize <= dfi.maxSize) {
      return { points: 20, reason: 'Project size in optimal range' };
    }
  }

  // Large project with participation limits
  if (dfi.maxParticipation) {
    const maxDFIAmount = projectSize * (dfi.maxParticipation / 100);
    if (maxDFIAmount >= 10_000_000) {
      return { points: 15, reason: `Can participate up to $${(maxDFIAmount / 1_000_000).toFixed(1)}M (${dfi.maxParticipation}%)` };
    }
  }

  return { points: 10 };
}

function scoreSpecialPrograms(dfi: DFI, project: ProjectInput): { points: number; reason?: string } {
  if (!dfi.specialPrograms) return { points: 0 };

  const desc = project.description.toLowerCase();
  const sector = project.sector;

  // Check for relevant programs
  for (const program of dfi.specialPrograms) {
    const programLower = program.toLowerCase();

    // Energy/power programs
    if (sector === 'energy' && (programLower.includes('energy') || programLower.includes('power'))) {
      return { points: 15, reason: `Relevant program: ${program}` };
    }

    // Climate programs
    if (programLower.includes('climate') || programLower.includes('green')) {
      return { points: 15, reason: `Climate program available: ${program}` };
    }

    // SME programs
    if (project.totalCost < 25_000_000 && programLower.includes('sme')) {
      return { points: 15, reason: `SME program available: ${program}` };
    }

    // Africa-specific programs
    if (programLower.includes('africa')) {
      return { points: 10, reason: `Africa-focused program: ${program}` };
    }
  }

  return { points: 5, reason: 'Multiple financing programs available' };
}

function determineRole(dfi: DFI, project: ProjectInput): 'senior' | 'subordinated' | 'mezzanine' | 'equity' | 'guarantee' {
  // Large, well-rated projects - DFI as senior
  if (project.totalCost > 100_000_000) {
    return 'senior';
  }

  // DFC tends to do guarantees
  if (dfi.id === 'dfc') {
    return 'guarantee';
  }

  // BII often does equity
  if (dfi.id === 'bii' && project.equityAmount / project.totalCost > 0.3) {
    return 'equity';
  }

  // Smaller/riskier projects - DFI as subordinated to crowd in commercial
  const countryProfile = getCountryProfile(project.country);
  if (countryProfile?.politicalRiskLevel === 'high') {
    return 'subordinated';
  }

  // Default to mezzanine for medium projects
  if (project.totalCost > 25_000_000) {
    return 'mezzanine';
  }

  return 'senior';
}

function estimateDFIContribution(dfi: DFI, project: ProjectInput): { min: number; max: number } {
  let maxContribution: number;

  if (dfi.maxParticipation) {
    maxContribution = project.totalCost * (dfi.maxParticipation / 100);
  } else if (dfi.maxSize) {
    maxContribution = Math.min(dfi.maxSize, project.totalCost * 0.25);
  } else {
    maxContribution = project.totalCost * 0.25; // Default 25%
  }

  const minContribution = dfi.minSize || Math.max(3_000_000, maxContribution * 0.3);

  return {
    min: Math.round(minContribution),
    max: Math.round(maxContribution)
  };
}

// ============================================
// DFI BLENDING RECOMMENDATIONS
// ============================================

export function recommendBlendedStructure(project: ProjectInput, dfiMatches: DFIMatch[]): BlendedStructure {
  const structure: BlendedStructure = {
    seniorDebt: { percentage: 0, sources: [] },
    subordinatedDebt: { percentage: 0, sources: [] },
    equity: { percentage: 0, sources: [] }
  };

  const equityRatio = project.equityAmount / project.totalCost;
  const debtRatio = project.debtAmount / project.totalCost;

  // Equity tranche
  structure.equity.percentage = Math.round(equityRatio * 100);
  structure.equity.sources.push('Project sponsor');

  // Find equity DFIs
  const equityDFIs = dfiMatches.filter(m => m.recommendedRole === 'equity');
  if (equityDFIs.length > 0) {
    structure.equity.sources.push(...equityDFIs.map(m => m.dfi.name));
  }

  // Debt tranches
  const seniorDFIs = dfiMatches.filter(m => m.recommendedRole === 'senior');
  const subDFIs = dfiMatches.filter(m => m.recommendedRole === 'subordinated' || m.recommendedRole === 'mezzanine');
  const guaranteeDFIs = dfiMatches.filter(m => m.recommendedRole === 'guarantee');

  // Senior debt
  if (seniorDFIs.length > 0) {
    structure.seniorDebt.percentage = Math.round(debtRatio * 60);  // 60% of debt as senior
    structure.seniorDebt.sources = ['Commercial banks', ...seniorDFIs.map(m => m.dfi.name)];
    structure.seniorDebt.estimatedRate = '6-9% USD';
  } else {
    structure.seniorDebt.percentage = Math.round(debtRatio * 50);
    structure.seniorDebt.sources = ['Commercial banks'];
  }

  // Subordinated/mezzanine
  if (subDFIs.length > 0) {
    structure.subordinatedDebt = {
      percentage: Math.round(debtRatio * 40),  // 40% of debt as sub
      sources: subDFIs.map(m => m.dfi.name)
    };
  }

  // Guarantees
  if (guaranteeDFIs.length > 0) {
    structure.guarantees = guaranteeDFIs.map(m => ({
      type: 'Political Risk Insurance',
      provider: m.dfi.name,
      coverage: 'Up to 90% of senior debt'
    }));
  }

  // Generate diagram
  structure.diagram = generateStructureDiagram(structure);

  return structure;
}

function generateStructureDiagram(structure: BlendedStructure): string {
  const lines: string[] = [];

  lines.push('┌─────────────────────────────────────┐');
  lines.push('│         BLENDED FINANCE STRUCTURE   │');
  lines.push('├─────────────────────────────────────┤');

  if (structure.seniorDebt.percentage > 0) {
    lines.push(`│ Senior Debt      │ ${structure.seniorDebt.percentage.toString().padStart(3)}% │ ${structure.seniorDebt.sources.slice(0, 2).join(', ').substring(0, 15).padEnd(15)} │`);
  }

  if (structure.subordinatedDebt && structure.subordinatedDebt.percentage > 0) {
    lines.push(`│ Subordinated     │ ${structure.subordinatedDebt.percentage.toString().padStart(3)}% │ ${structure.subordinatedDebt.sources.slice(0, 2).join(', ').substring(0, 15).padEnd(15)} │`);
  }

  if (structure.mezzanine && structure.mezzanine.percentage > 0) {
    lines.push(`│ Mezzanine        │ ${structure.mezzanine.percentage.toString().padStart(3)}% │ ${structure.mezzanine.sources.slice(0, 2).join(', ').substring(0, 15).padEnd(15)} │`);
  }

  lines.push(`│ Equity           │ ${structure.equity.percentage.toString().padStart(3)}% │ ${structure.equity.sources.slice(0, 2).join(', ').substring(0, 15).padEnd(15)} │`);

  lines.push('└─────────────────────────────────────┘');

  if (structure.guarantees && structure.guarantees.length > 0) {
    lines.push('');
    lines.push('+ Guarantees: ' + structure.guarantees.map(g => g.provider).join(', '));
  }

  return lines.join('\n');
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getDFIRequirements(dfiId: string): string[] {
  const dfi = DFI_DATABASE.find(d => d.id === dfiId);
  return dfi?.keyRequirements || [];
}

export function getDFIPrograms(dfiId: string): string[] {
  const dfi = DFI_DATABASE.find(d => d.id === dfiId);
  return dfi?.specialPrograms || [];
}

export function getTopDFIsForCountry(country: ProjectInput['country'], limit = 3): DFI[] {
  const countryProfile = getCountryProfile(country);
  const matching = DFI_DATABASE.filter(dfi => {
    if (dfi.eligibleCountries === 'all') return true;
    return dfi.eligibleCountries.includes(country);
  });

  // Prioritize based on country region and risk
  matching.sort((a, b) => {
    // Prefer AfDB for all Africa
    if (a.id === 'afdb') return -1;
    if (b.id === 'afdb') return 1;

    // Prefer DFI from same region/historical ties
    if (countryProfile?.region === 'west_africa' && a.id === 'proparco') return -1;
    if (countryProfile?.region === 'east_africa' && a.id === 'bii') return -1;
    if (countryProfile?.region === 'southern_africa' && a.id === 'fmo') return -1;

    return 0;
  });

  return matching.slice(0, limit);
}
