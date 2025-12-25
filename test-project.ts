// Test script for TransitionPath Africa
// Tests the validation engine with a sample Nigerian Solar IPP project

import { validateProject } from './src/engines/validator.js';
import { matchDFIs } from './src/engines/dfiMatcher.js';
import { detectGreenwashing } from './src/engines/greenwashDetector.js';
import { recommendKPIs } from './src/data/sectors.js';
import type { ProjectInput } from './src/types/index.js';

// Sample Project: Nigerian Solar IPP (100MW, $150M)
const nigerianSolarProject: ProjectInput = {
  projectName: 'Kaduna Solar Farm',
  country: 'nigeria',
  sector: 'energy',
  projectType: 'Solar PV utility-scale',
  description: 'Development of a 100MW solar PV plant in Kaduna State with 20-year PPA with Nigerian Bulk Electricity Trading Plc (NBET). Project includes battery storage for grid stability. Aligned with Nigeria Power Africa commitments and NDC targets.',

  // Financials
  totalCost: 150_000_000,
  debtAmount: 105_000_000,  // 70% debt
  equityAmount: 45_000_000, // 30% equity

  // Emissions (displacing gas-fired generation)
  currentEmissions: {
    scope1: 0,      // Solar has no direct emissions
    scope2: 500,    // Grid electricity during construction
    scope3: 50000   // Embodied carbon in panels, supply chain
  },
  targetEmissions: {
    scope1: 0,
    scope2: 100,    // Minimal operational emissions
    scope3: 10000   // Reduced through local sourcing
  },
  targetYear: 2030,

  // Transition Strategy
  transitionStrategy: 'This project is part of our company-wide commitment to develop 500MW of renewable energy across West Africa by 2030, aligned with the Paris Agreement 1.5°C pathway. We have committed to SBTi validation and will be carbon neutral by 2040.',
  hasPublishedPlan: true,
  thirdPartyVerification: true,

  // Project Details
  technology: 'Bifacial solar PV with 50MWh BESS',
  timeline: {
    constructionStart: '2025-Q2',
    operationsStart: '2026-Q4',
    projectLife: 25
  }
};

console.log('='.repeat(60));
console.log('TRANSITIONPATH AFRICA - TEST ASSESSMENT');
console.log('='.repeat(60));
console.log(`\nProject: ${nigerianSolarProject.projectName}`);
console.log(`Country: ${nigerianSolarProject.country.toUpperCase()}`);
console.log(`Sector: ${nigerianSolarProject.sector}`);
console.log(`Size: $${(nigerianSolarProject.totalCost / 1_000_000).toFixed(0)}M`);
console.log('');

// Run full assessment
console.log('\n--- FULL ASSESSMENT ---\n');
const assessment = validateProject(nigerianSolarProject);

console.log(`Eligibility Status: ${assessment.eligibilityStatus.toUpperCase()}`);
console.log(`Overall Score: ${assessment.overallScore}/100`);

console.log('\nLMA Component Scores:');
Object.entries(assessment.components).forEach(([name, score]) => {
  console.log(`  ${name}: ${score.score}/${score.maxScore} (${score.percentage}%)`);
});

console.log('\n--- DFI MATCHES ---\n');
console.log(`Found ${assessment.eligibleDFIs.length} eligible DFIs:\n`);
assessment.eligibleDFIs.forEach((match, i) => {
  console.log(`${i + 1}. ${match.dfi.name} (${match.dfi.fullName})`);
  console.log(`   Match Score: ${match.matchScore}/100`);
  console.log(`   Role: ${match.recommendedRole}`);
  console.log(`   Est. Size: $${(match.estimatedSize?.min || 0) / 1_000_000}M - $${(match.estimatedSize?.max || 0) / 1_000_000}M`);
  console.log(`   Reasons: ${match.matchReasons.join('; ')}`);
  if (match.concerns.length > 0) {
    console.log(`   Concerns: ${match.concerns.join('; ')}`);
  }
  console.log('');
});

console.log('\n--- GREENWASHING ASSESSMENT ---\n');
console.log(`Risk Level: ${assessment.greenwashingRisk.overallRisk.toUpperCase()}`);
console.log(`Risk Score: ${assessment.greenwashingRisk.riskScore}/100`);
if (assessment.greenwashingRisk.redFlags.length > 0) {
  console.log('\nRed Flags:');
  assessment.greenwashingRisk.redFlags.forEach(flag => {
    console.log(`  [${flag.severity.toUpperCase()}] ${flag.description}`);
  });
}
console.log('\nPositive Indicators:');
assessment.greenwashingRisk.positiveIndicators.forEach(ind => {
  console.log(`  + ${ind}`);
});

console.log('\n--- RECOMMENDED KPIs ---\n');
assessment.recommendedKPIs.forEach(rec => {
  console.log(`${rec.kpi.name} (${rec.kpi.unit})`);
  console.log(`  ${rec.rationale}`);
  console.log('');
});

console.log('\n--- SBTi ALIGNMENT ---\n');
console.log(`Scope 1 Aligned: ${assessment.sbtiAssessment.scope1Aligned ? 'YES' : 'NO'}`);
console.log(`Scope 2 Aligned: ${assessment.sbtiAssessment.scope2Aligned ? 'YES' : 'NO'}`);
console.log(`Scope 3 Aligned: ${assessment.sbtiAssessment.scope3Aligned ? 'YES' : 'NO'}`);
console.log('\nFeedback:');
assessment.sbtiAssessment.feedback.forEach(f => console.log(`  - ${f}`));

console.log('\n--- PARIS ALIGNMENT ---\n');
console.log(`Article 2.1(c) (Finance Flows): ${assessment.parisAlignment.article2_1c_aligned ? 'YES' : 'NO'}`);
console.log(`Article 4 (NDC Aligned): ${assessment.parisAlignment.article4_ndcAligned ? 'YES' : 'NO'}`);
console.log(`Article 9 (Climate Finance): ${assessment.parisAlignment.article9_climateFinance ? 'YES' : 'NO'}`);
console.log(`Article 13 (Transparency): ${assessment.parisAlignment.article13_transparency ? 'YES' : 'NO'}`);

console.log('\n--- NEXT STEPS ---\n');
assessment.nextSteps.forEach((step, i) => {
  console.log(`${i + 1}. ${step}`);
});

console.log('\n--- REQUIRED IMPROVEMENTS ---\n');
if (assessment.requiredImprovements.length === 0) {
  console.log('No critical improvements required.');
} else {
  assessment.requiredImprovements.forEach(imp => {
    console.log(`! ${imp}`);
  });
}

console.log('\n--- SUGGESTED ENHANCEMENTS ---\n');
assessment.suggestedEnhancements.forEach(enh => {
  console.log(`> ${enh}`);
});

console.log('\n' + '='.repeat(60));
console.log('ASSESSMENT COMPLETE');
console.log('='.repeat(60));
