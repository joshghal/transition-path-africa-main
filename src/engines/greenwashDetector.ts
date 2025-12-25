// Greenwashing Detector Engine
// Identifies red flags and risks in transition claims

import type {
  ProjectInput,
  RedFlag,
  GreenwashingAssessment,
  RiskLevel
} from '../types/index.js';

// ============================================
// RED FLAG PATTERNS
// ============================================

const RED_FLAG_PATTERNS: {
  id: string;
  category: RedFlag['category'];
  severity: RiskLevel;
  pattern: (project: ProjectInput) => boolean;
  description: string;
  recommendation: string;
}[] = [
  // COMMITMENT FLAGS
  {
    id: 'vague_commitment',
    category: 'commitment',
    severity: 'high',
    pattern: (project) => {
      const strategy = project.transitionStrategy.toLowerCase();
      const vagueTerms = ['aspire', 'intend', 'aim to', 'explore', 'consider', 'may'];
      const hasVague = vagueTerms.some(term => strategy.includes(term));
      const hasTimeline = /\b20\d{2}\b/.test(strategy);
      return hasVague && !hasTimeline;
    },
    description: 'Vague commitments without specific timelines',
    recommendation: 'Add specific, time-bound targets with measurable milestones'
  },
  {
    id: 'no_timeline',
    category: 'commitment',
    severity: 'medium',
    pattern: (project) => {
      return project.targetYear === 0 || project.targetYear > 2050;
    },
    description: 'Missing or unreasonably distant target timeline',
    recommendation: 'Set target year aligned with Paris Agreement (2030 interim, 2050 net-zero)'
  },
  {
    id: 'no_published_plan',
    category: 'commitment',
    severity: 'high',
    pattern: (project) => !project.hasPublishedPlan,
    description: 'No published transition plan or strategy',
    recommendation: 'Publish entity-level transition strategy aligned with science-based pathways'
  },

  // SCOPE FLAGS
  {
    id: 'missing_scope3',
    category: 'scope',
    severity: 'high',
    pattern: (project) => {
      const materialSectors = ['manufacturing', 'agriculture', 'mining'];
      return materialSectors.includes(project.sector) &&
        (!project.currentEmissions.scope3 || project.currentEmissions.scope3 === 0);
    },
    description: 'Missing Scope 3 emissions for sector where they are likely material',
    recommendation: 'Conduct Scope 3 assessment - likely represents significant portion of footprint'
  },
  {
    id: 'scope3_excluded',
    category: 'scope',
    severity: 'medium',
    pattern: (project) => {
      if (!project.currentEmissions.scope3) return false;
      const total = project.currentEmissions.scope1 + project.currentEmissions.scope2 + project.currentEmissions.scope3;
      const scope3Pct = (project.currentEmissions.scope3 / total) * 100;
      const hasScope3Target = project.targetEmissions.scope3 && project.targetEmissions.scope3 > 0;
      return scope3Pct > 40 && !hasScope3Target;
    },
    description: 'Scope 3 represents significant emissions but no reduction target set',
    recommendation: 'Include Scope 3 reduction target - it represents >40% of your footprint'
  },

  // AMBITION FLAGS
  {
    id: 'below_bau',
    category: 'ambition',
    severity: 'high',
    pattern: (project) => {
      const totalCurrent = project.currentEmissions.scope1 + project.currentEmissions.scope2;
      const totalTarget = project.targetEmissions.scope1 + project.targetEmissions.scope2;
      const reduction = ((totalCurrent - totalTarget) / totalCurrent) * 100;
      const yearsToTarget = project.targetYear - new Date().getFullYear();
      const annualReduction = reduction / yearsToTarget;
      // Below 2-3% annual reduction is often BAU for many sectors
      return annualReduction < 2;
    },
    description: 'Target trajectory appears below business-as-usual',
    recommendation: 'Increase ambition - current targets may be achieved through normal efficiency gains'
  },
  {
    id: 'weak_targets',
    category: 'ambition',
    severity: 'medium',
    pattern: (project) => {
      const totalCurrent = project.currentEmissions.scope1 + project.currentEmissions.scope2;
      const totalTarget = project.targetEmissions.scope1 + project.targetEmissions.scope2;
      const reduction = ((totalCurrent - totalTarget) / totalCurrent) * 100;
      return project.targetYear <= 2030 && reduction < 25;
    },
    description: 'Reduction target insufficient for 2030 milestone',
    recommendation: 'SBTi requires ~42% reduction by 2030 for 1.5°C alignment'
  },

  // VERIFICATION FLAGS
  {
    id: 'no_verification',
    category: 'verification',
    severity: 'medium',
    pattern: (project) => !project.thirdPartyVerification,
    description: 'No third-party verification of transition claims',
    recommendation: 'Engage independent verifier (SBTi, second-party opinion, or assurance provider)'
  },

  // TECHNOLOGY FLAGS
  {
    id: 'fossil_lockin',
    category: 'technology',
    severity: 'high',
    pattern: (project) => {
      const desc = project.description.toLowerCase();
      const lockInTerms = ['new coal', 'coal expansion', 'new diesel', 'expand fossil', 'new oil'];
      return lockInTerms.some(term => desc.includes(term));
    },
    description: 'Project may lock in carbon-intensive infrastructure',
    recommendation: 'Avoid investments in assets with >20 year life that lock in fossil fuels'
  },
  {
    id: 'offset_heavy',
    category: 'technology',
    severity: 'medium',
    pattern: (project) => {
      const strategy = project.transitionStrategy.toLowerCase();
      const desc = project.description.toLowerCase();
      const offsetTerms = ['offset', 'carbon credit', 'compensate', 'neutralize'];
      const hasOffsets = offsetTerms.some(term => strategy.includes(term) || desc.includes(term));
      // Check if reduction is minimal
      const totalCurrent = project.currentEmissions.scope1 + project.currentEmissions.scope2;
      const totalTarget = project.targetEmissions.scope1 + project.targetEmissions.scope2;
      const reduction = ((totalCurrent - totalTarget) / totalCurrent) * 100;
      return hasOffsets && reduction < 20;
    },
    description: 'Heavy reliance on offsets rather than direct emissions reductions',
    recommendation: 'Prioritize direct emissions reductions; offsets only for residual emissions'
  },

  // BASELINE FLAGS
  {
    id: 'missing_baseline',
    category: 'baseline',
    severity: 'high',
    pattern: (project) => {
      return project.currentEmissions.scope1 === 0 && project.currentEmissions.scope2 === 0;
    },
    description: 'No baseline emissions data provided',
    recommendation: 'Establish robust emissions baseline with third-party verification'
  },
  {
    id: 'cherry_picked_baseline',
    category: 'baseline',
    severity: 'medium',
    pattern: (project) => {
      // Flag if target looks too easy relative to stated baseline
      const totalCurrent = project.currentEmissions.scope1 + project.currentEmissions.scope2;
      const totalTarget = project.targetEmissions.scope1 + project.targetEmissions.scope2;
      // If target is very close to current, might be using an inflated baseline
      return totalTarget > totalCurrent * 0.9;
    },
    description: 'Target appears achievable with minimal effort - possible baseline issue',
    recommendation: 'Verify baseline year is representative and not an anomalously high year'
  }
];

// ============================================
// POSITIVE INDICATORS
// ============================================

const POSITIVE_PATTERNS: {
  check: (project: ProjectInput) => boolean;
  indicator: string;
}[] = [
  {
    check: (p) => p.hasPublishedPlan,
    indicator: 'Published transition strategy exists'
  },
  {
    check: (p) => p.thirdPartyVerification,
    indicator: 'Third-party verification in place'
  },
  {
    check: (p) => {
      const strategy = p.transitionStrategy.toLowerCase();
      return strategy.includes('sbti') || strategy.includes('science-based');
    },
    indicator: 'Aligned with science-based targets'
  },
  {
    check: (p) => {
      const strategy = p.transitionStrategy.toLowerCase();
      return strategy.includes('paris') || strategy.includes('1.5');
    },
    indicator: 'References Paris Agreement alignment'
  },
  {
    check: (p) => {
      const total = p.currentEmissions.scope1 + p.currentEmissions.scope2;
      const target = p.targetEmissions.scope1 + p.targetEmissions.scope2;
      return ((total - target) / total) * 100 >= 42;
    },
    indicator: 'Ambitious reduction target (>42%)'
  },
  {
    check: (p) => p.currentEmissions.scope3 !== undefined && p.currentEmissions.scope3 > 0,
    indicator: 'Scope 3 emissions measured'
  },
  {
    check: (p) => p.targetYear <= 2030,
    indicator: 'Near-term target year (by 2030)'
  }
];

// ============================================
// MAIN DETECTION FUNCTION
// ============================================

export function detectGreenwashing(project: ProjectInput): GreenwashingAssessment {
  const redFlags: RedFlag[] = [];
  const positiveIndicators: string[] = [];

  // Check for red flags
  for (const pattern of RED_FLAG_PATTERNS) {
    if (pattern.pattern(project)) {
      redFlags.push({
        id: pattern.id,
        category: pattern.category,
        severity: pattern.severity,
        description: pattern.description,
        recommendation: pattern.recommendation
      });
    }
  }

  // Check for positive indicators
  for (const positive of POSITIVE_PATTERNS) {
    if (positive.check(project)) {
      positiveIndicators.push(positive.indicator);
    }
  }

  // Calculate risk score
  const riskScore = calculateRiskScore(redFlags, positiveIndicators);

  // Determine overall risk level
  let overallRisk: RiskLevel;
  if (riskScore >= 70) {
    overallRisk = 'high';
  } else if (riskScore >= 40) {
    overallRisk = 'medium';
  } else {
    overallRisk = 'low';
  }

  // Generate recommendations
  const recommendations = generateRecommendations(redFlags, overallRisk);

  return {
    overallRisk,
    riskScore,
    redFlags,
    positiveIndicators,
    recommendations
  };
}

function calculateRiskScore(redFlags: RedFlag[], positiveIndicators: string[]): number {
  let score = 0;

  // Add points for red flags
  for (const flag of redFlags) {
    switch (flag.severity) {
      case 'high':
        score += 25;
        break;
      case 'medium':
        score += 15;
        break;
      case 'low':
        score += 5;
        break;
    }
  }

  // Subtract points for positive indicators
  score -= positiveIndicators.length * 10;

  // Cap between 0-100
  return Math.max(0, Math.min(100, score));
}

function generateRecommendations(redFlags: RedFlag[], overallRisk: RiskLevel): string[] {
  const recommendations: string[] = [];

  // Priority recommendations based on high-severity flags
  const highSeverity = redFlags.filter(f => f.severity === 'high');
  highSeverity.forEach(flag => {
    recommendations.push(`[CRITICAL] ${flag.recommendation}`);
  });

  // Medium severity
  const mediumSeverity = redFlags.filter(f => f.severity === 'medium');
  mediumSeverity.slice(0, 3).forEach(flag => {
    recommendations.push(flag.recommendation);
  });

  // Add general recommendations based on overall risk
  if (overallRisk === 'high') {
    recommendations.push('Consider engaging transition finance advisor before proceeding');
    recommendations.push('Significant improvements needed before DFI submission');
  } else if (overallRisk === 'medium') {
    recommendations.push('Address key concerns to strengthen transition credentials');
  }

  return recommendations;
}

// ============================================
// QUICK GREENWASH CHECK
// ============================================

export function quickGreenwashCheck(project: ProjectInput): {
  risk: RiskLevel;
  summary: string;
  topConcerns: string[];
} {
  const assessment = detectGreenwashing(project);

  const topConcerns = assessment.redFlags
    .filter(f => f.severity === 'high')
    .slice(0, 3)
    .map(f => f.description);

  let summary: string;
  switch (assessment.overallRisk) {
    case 'high':
      summary = `High greenwashing risk (score: ${assessment.riskScore}). ${assessment.redFlags.length} red flags identified. Significant improvements needed.`;
      break;
    case 'medium':
      summary = `Medium greenwashing risk (score: ${assessment.riskScore}). ${assessment.redFlags.length} concerns identified. ${assessment.positiveIndicators.length} positive indicators present.`;
      break;
    case 'low':
      summary = `Low greenwashing risk (score: ${assessment.riskScore}). ${assessment.positiveIndicators.length} positive indicators. Strong transition credentials.`;
      break;
  }

  return {
    risk: assessment.overallRisk,
    summary,
    topConcerns
  };
}
