// Transition Validator Engine
// Validates projects against LMA Transition Loan Guide requirements

import type {
  ProjectInput,
  ComponentScore,
  EligibilityStatus,
  AssessmentResult,
  KPIRecommendation,
  TargetAmbitionAssessment,
  SectorBenchmarkComparison
} from '../types/index.js';

import { LMA_COMPONENTS, getEligibilityThresholds, getTotalMaxScore } from '../data/lmaFramework.js';
import { getCountryProfile, getCountryRequirements } from '../data/countries.js';
import { recommendKPIs, getKPIsForSector } from '../data/sectors.js';
import { assessSBTiAlignment, assessParisAlignment } from '../data/standards.js';
import { matchDFIs } from './dfiMatcher.js';
import { detectGreenwashing } from './greenwashDetector.js';
import { generateBlendedStructure, generateDocumentChecklist } from './structureAdvisor.js';
import {
  isTargetAmbitious,
  getSectorBenchmarks,
  SBTI_BENCHMARKS
} from '../data/baselineMetrics.js';

// ============================================
// MAIN VALIDATION FUNCTION
// ============================================

export function validateProject(project: ProjectInput): AssessmentResult {
  // 1. Score each LMA component
  const componentScores = scoreLMAComponents(project);

  // 2. Calculate overall score
  const totalScore = Object.values(componentScores).reduce((sum, c) => sum + c.score, 0);
  const maxScore = getTotalMaxScore();
  const overallScore = Math.round((totalScore / maxScore) * 100);

  // 3. Determine eligibility status
  const thresholds = getEligibilityThresholds();
  let eligibilityStatus: EligibilityStatus;
  if (overallScore >= thresholds.eligible) {
    eligibilityStatus = 'eligible';
  } else if (overallScore >= thresholds.partial) {
    eligibilityStatus = 'partial';
  } else {
    eligibilityStatus = 'ineligible';
  }

  // 4. SBTi and Paris alignment
  const sbtiAssessment = assessSBTiAlignment(project);
  const parisAlignment = assessParisAlignment(project);

  // 4.5 Target ambition assessment against benchmarks
  const targetAmbition = assessTargetAmbition(project);

  // 5. KPI recommendations
  const kpis = getKPIRecommendations(project);

  // 6. Greenwashing detection
  const greenwashingRisk = detectGreenwashing(project);

  // 7. DFI matching
  const eligibleDFIs = matchDFIs(project);

  // 8. Recommended structure
  const recommendedStructure = generateBlendedStructure(project, eligibleDFIs);

  // 9. Documentation requirements
  const requiredDocuments = generateDocumentChecklist(project, eligibleDFIs);

  // 10. Generate improvement recommendations
  const { requiredImprovements, suggestedEnhancements } = generateRecommendations(
    componentScores,
    sbtiAssessment,
    parisAlignment,
    greenwashingRisk,
    targetAmbition
  );

  // 11. Next steps
  const nextSteps = generateNextSteps(eligibilityStatus, project);

  return {
    projectName: project.projectName,
    country: project.country,
    sector: project.sector,
    eligibilityStatus,
    overallScore,
    components: componentScores,
    sbtiAssessment,
    parisAlignment,
    targetAmbition,
    recommendedKPIs: kpis,
    greenwashingRisk,
    requiredImprovements,
    suggestedEnhancements,
    eligibleDFIs,
    recommendedStructure,
    requiredDocuments,
    nextSteps,
    assessmentDate: new Date().toISOString().split('T')[0],
    assessmentVersion: '1.0.0'
  };
}

// ============================================
// LMA COMPONENT SCORING
// ============================================

interface LMAComponentScores {
  strategyAlignment: ComponentScore;
  useOfProceeds: ComponentScore;
  projectSelection: ComponentScore;
  proceedsManagement: ComponentScore;
  reporting: ComponentScore;
}

function scoreLMAComponents(project: ProjectInput): LMAComponentScores {
  const scores: Partial<LMAComponentScores> = {};

  const componentMapping: Record<number, keyof LMAComponentScores> = {
    1: 'strategyAlignment',
    2: 'useOfProceeds',
    3: 'projectSelection',
    4: 'proceedsManagement',
    5: 'reporting'
  };

  for (const component of LMA_COMPONENTS) {
    const criteriaResults = component.criteria.map(criterion => {
      if (criterion.checkFn) {
        return criterion.checkFn(project);
      }
      return { met: false, score: 0, feedback: 'Not assessed' };
    });

    const totalScore = criteriaResults.reduce((sum, r) => sum + r.score, 0);
    const feedback = criteriaResults
      .filter(r => r.feedback)
      .map(r => r.feedback);

    const key = componentMapping[component.id];
    scores[key] = {
      componentId: component.id,
      componentName: component.name,
      score: totalScore,
      maxScore: component.maxScore,
      percentage: Math.round((totalScore / component.maxScore) * 100),
      criteria: criteriaResults,
      feedback
    };
  }

  return scores as LMAComponentScores;
}

// ============================================
// KPI RECOMMENDATIONS
// ============================================

function getKPIRecommendations(project: ProjectInput): KPIRecommendation[] {
  const sectorKPIs = recommendKPIs(project.sector, project.description);
  const allSectorKPIs = getKPIsForSector(project.sector);

  const recommendations: KPIRecommendation[] = [];

  for (const kpi of sectorKPIs) {
    // Calculate relevance based on project alignment
    let relevanceScore = 50; // Base score

    // Boost if KPI matches project type keywords
    const desc = project.description.toLowerCase();
    if (desc.includes(kpi.name.toLowerCase().split(' ')[0])) {
      relevanceScore += 30;
    }

    // Boost if science-based
    if (kpi.isScienceBased) {
      relevanceScore += 20;
    }

    recommendations.push({
      kpi,
      relevanceScore: Math.min(100, relevanceScore),
      rationale: generateKPIRationale(kpi, project)
    });
  }

  // Sort by relevance and return top 5
  recommendations.sort((a, b) => b.relevanceScore - a.relevanceScore);
  return recommendations.slice(0, 5);
}

function generateKPIRationale(kpi: { name: string; unit: string; description: string; ambitionGuidance: string }, project: ProjectInput): string {
  return `${kpi.name} (${kpi.unit}) is recommended for ${project.sector} projects. ${kpi.ambitionGuidance}`;
}

// ============================================
// TARGET AMBITION ASSESSMENT
// ============================================

function assessTargetAmbition(project: ProjectInput): TargetAmbitionAssessment {
  const feedback: string[] = [];

  // Calculate total emissions
  const currentTotal = project.currentEmissions.scope1 + project.currentEmissions.scope2 +
    (project.currentEmissions.scope3 || 0);
  const targetTotal = project.targetEmissions.scope1 + project.targetEmissions.scope2 +
    (project.targetEmissions.scope3 || 0);

  // Use baseline metrics to check ambition
  const ambitionResult = isTargetAmbitious(currentTotal, targetTotal, project.targetYear);

  // Get sector-specific benchmarks
  const sectorBenchmarks = getSectorBenchmarks(project.sector);
  const benchmarkComparisons: SectorBenchmarkComparison[] = sectorBenchmarks.map(benchmark => {
    // For now, mark as not_assessed since we don't have intensity data
    // This could be enhanced to calculate intensity from project data
    return {
      metric: benchmark.metric,
      unit: benchmark.unit,
      projectValue: undefined,
      benchmark2030: benchmark.target2030,
      benchmark2050: benchmark.target2050,
      status: 'not_assessed' as const,
      source: benchmark.source
    };
  });

  // Generate feedback
  if (ambitionResult.ambitious) {
    feedback.push(`Target reduction of ${ambitionResult.reduction.toFixed(1)}% exceeds SBTi 1.5°C requirement of ${ambitionResult.required}%`);
  } else {
    feedback.push(`Target reduction of ${ambitionResult.reduction.toFixed(1)}% is below SBTi 1.5°C requirement of ${ambitionResult.required}%`);
    feedback.push(`Gap of ${ambitionResult.gap.toFixed(1)}% needs to be addressed for science-based target alignment`);
  }

  // Add pathway context
  if (project.targetYear <= 2030) {
    feedback.push(`Near-term target: SBTi requires ${SBTI_BENCHMARKS.nearTerm.absoluteReduction_1_5C}% reduction by 2030 for 1.5°C pathway`);
  } else if (project.targetYear <= 2040) {
    feedback.push(`Mid-term target: Interpolated requirement is ~70% reduction`);
  } else {
    feedback.push(`Long-term target: SBTi requires ${SBTI_BENCHMARKS.longTerm.absoluteReduction}% reduction by 2050 with max ${SBTI_BENCHMARKS.longTerm.residualEmissions}% residual`);
  }

  return {
    isAmbitious: ambitionResult.ambitious,
    actualReduction: ambitionResult.reduction,
    requiredReduction: ambitionResult.required,
    gap: ambitionResult.gap,
    sectorBenchmarks: benchmarkComparisons,
    feedback
  };
}

// ============================================
// RECOMMENDATION GENERATION
// ============================================

interface Recommendations {
  requiredImprovements: string[];
  suggestedEnhancements: string[];
}

function generateRecommendations(
  _components: LMAComponentScores,
  sbti: { feedback: string[] },
  paris: { feedback: string[] },
  greenwash: { redFlags: Array<{ recommendation: string }> },
  targetAmbition: TargetAmbitionAssessment
): Recommendations {
  const requiredImprovements: string[] = [];
  const suggestedEnhancements: string[] = [];

  // From component scores - look for low scores
  // (Implementation simplified - would analyze each component)

  // From SBTi assessment
  sbti.feedback.forEach(f => {
    if (f.includes('insufficient') || f.includes('needs improvement')) {
      requiredImprovements.push(f);
    } else if (f.includes('Note:') || f.includes('Consider')) {
      suggestedEnhancements.push(f);
    }
  });

  // From Paris alignment
  paris.feedback.forEach(f => {
    if (f.includes('Strengthen') || f.includes('Enhance')) {
      suggestedEnhancements.push(f);
    }
  });

  // From greenwashing
  greenwash.redFlags.forEach(flag => {
    requiredImprovements.push(flag.recommendation);
  });

  // From target ambition assessment
  if (!targetAmbition.isAmbitious) {
    requiredImprovements.push(`Increase emissions reduction target by ${targetAmbition.gap.toFixed(1)}% to meet SBTi 1.5°C pathway`);
  }

  return { requiredImprovements, suggestedEnhancements };
}

// ============================================
// NEXT STEPS GENERATION
// ============================================

function generateNextSteps(status: EligibilityStatus, project: ProjectInput): string[] {
  const steps: string[] = [];

  if (status === 'eligible') {
    steps.push('Proceed with DFI engagement - project meets LMA transition loan criteria');
    steps.push('Prepare information memorandum for DFI submission');
    steps.push('Engage third-party verifier for transition credentials');
    steps.push('Finalize KPI/SPT framework with independent calibration');
  } else if (status === 'partial') {
    steps.push('Address required improvements before DFI submission');
    steps.push('Strengthen transition strategy documentation');
    steps.push('Consider engaging transition finance advisor');
    steps.push('Develop more ambitious science-based targets');
  } else {
    steps.push('Significant work needed before transition loan eligibility');
    steps.push('Develop comprehensive entity-level transition strategy');
    steps.push('Establish baseline emissions and set science-based targets');
    steps.push('Consider alternative green/sustainability-linked financing initially');
  }

  // Country-specific steps
  const countryProfile = getCountryProfile(project.country);
  if (countryProfile) {
    steps.push(`Ensure compliance with ${countryProfile.name} regulatory requirements`);
    if (countryProfile.politicalRiskLevel === 'high') {
      steps.push('Consider political risk insurance given country risk profile');
    }
  }

  return steps;
}

// ============================================
// QUICK ASSESSMENT (Simplified)
// ============================================

export function quickAssess(project: ProjectInput): {
  eligible: boolean;
  score: number;
  summary: string;
} {
  const result = validateProject(project);

  let summary: string;
  if (result.eligibilityStatus === 'eligible') {
    summary = `Project is eligible for transition financing with ${result.overallScore}% LMA alignment. ${result.eligibleDFIs.length} DFIs matched.`;
  } else if (result.eligibilityStatus === 'partial') {
    summary = `Project partially eligible (${result.overallScore}%). Key improvements needed: ${result.requiredImprovements.slice(0, 2).join('; ')}`;
  } else {
    summary = `Project not currently eligible (${result.overallScore}%). Consider addressing: ${result.requiredImprovements.slice(0, 2).join('; ')}`;
  }

  return {
    eligible: result.eligibilityStatus === 'eligible',
    score: result.overallScore,
    summary
  };
}
