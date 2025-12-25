// Loan Agreement Reviewer - Uses AI to check transition loan compliance
// Now with multi-tier fallback: Groq Primary → Groq Secondary → ASI1

import { SLLP_CORE_COMPONENTS, TRANSITION_LOAN_COMPONENTS } from '../data/loanClauses.js';
import { callAI } from './apiHandler.js';

// ============================================
// TYPES
// ============================================

export interface ComplianceCheck {
  component: string;
  componentNumber: number;
  status: 'compliant' | 'partial' | 'missing' | 'not_assessed';
  findings: string[];
  recommendations: string[];
  clauseReferences?: string[];
}

export interface LoanReviewResult {
  success: boolean;
  overallCompliance: 'compliant' | 'partial' | 'non_compliant';
  complianceScore: number;  // 0-100
  sllpChecks: ComplianceCheck[];
  transitionChecks: ComplianceCheck[];
  criticalGaps: string[];
  recommendations: string[];
  summary: string;
  error?: string;
}

// ============================================
// REVIEW PROMPT
// ============================================

const REVIEW_PROMPT = `You are an expert in transition finance and loan documentation review.

Analyze the provided loan document against the LMA Sustainability-Linked Loan Principles (SLLP) and Transition Loan requirements.

SLLP 5 CORE COMPONENTS TO CHECK:
1. Selection of KPIs - Must be relevant, core, material, measurable, benchmarkable
2. Calibration of SPTs - Must be ambitious, beyond BAU, beyond regulatory
3. Loan Characteristics - Must have margin adjustment tied to SPT achievement
4. Reporting - Must require annual reporting with methodology disclosure
5. Verification - Must require external verification by qualified reviewer

TRANSITION LOAN ADDITIONAL REQUIREMENTS:
1. Enterprise-Wide Transition Strategy - Must reference published transition plan
2. Use of Proceeds - Must specify eligible transition activities
3. Project Evaluation & Selection - Must have governance process
4. Management of Proceeds - Must have tracking mechanism
5. Reporting & Verification - Must include emissions reduction reporting

For each component, assess:
- Whether it is addressed in the document
- If addressed, whether it meets the requirements
- What is missing or needs improvement

Return JSON in this format:
{
  "sllpCompliance": [
    {
      "component": "Selection of KPIs",
      "componentNumber": 1,
      "status": "compliant|partial|missing",
      "findings": ["what the document includes"],
      "recommendations": ["what should be added/improved"]
    }
  ],
  "transitionCompliance": [
    {
      "component": "Enterprise-Wide Transition Strategy",
      "componentNumber": 1,
      "status": "compliant|partial|missing",
      "findings": ["what the document includes"],
      "recommendations": ["what should be added/improved"]
    }
  ],
  "criticalGaps": ["list of most important missing elements"],
  "overallAssessment": "compliant|partial|non_compliant",
  "summary": "2-3 sentence summary of compliance status"
}`;

// ============================================
// MAIN REVIEW FUNCTION
// ============================================

export async function reviewLoanAgreement(
  documentText: string
): Promise<LoanReviewResult> {
  if (!documentText || documentText.trim().length < 100) {
    return {
      success: false,
      overallCompliance: 'non_compliant',
      complianceScore: 0,
      sllpChecks: [],
      transitionChecks: [],
      criticalGaps: [],
      recommendations: [],
      summary: '',
      error: 'Document text too short for meaningful analysis'
    };
  }

  // Use centralized API handler with fallback
  const result = await callAI({
    systemPrompt: REVIEW_PROMPT,
    userPrompt: `Review this loan document for SLLP and Transition Loan compliance:\n\n${documentText.substring(0, 15000)}`,
    temperature: 0.1,
    maxTokens: 3000,
    jsonMode: true
  });

  if (!result.success) {
    return {
      success: false,
      overallCompliance: 'non_compliant',
      complianceScore: 0,
      sllpChecks: [],
      transitionChecks: [],
      criticalGaps: [],
      recommendations: [],
      summary: '',
      error: result.error || 'AI review failed'
    };
  }

  // Parse AI response
  return parseReviewResponse(result.content || '');
}

// ============================================
// RESPONSE PARSING
// ============================================

function parseReviewResponse(content: string): LoanReviewResult {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return createErrorResult('Could not find JSON in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Build SLLP checks
    const sllpChecks: ComplianceCheck[] = (parsed.sllpCompliance || []).map((c: any) => ({
      component: c.component,
      componentNumber: c.componentNumber,
      status: c.status || 'not_assessed',
      findings: c.findings || [],
      recommendations: c.recommendations || []
    }));

    // Ensure all 5 SLLP components are represented
    for (let i = 1; i <= 5; i++) {
      if (!sllpChecks.find(c => c.componentNumber === i)) {
        const componentInfo = SLLP_CORE_COMPONENTS[i as keyof typeof SLLP_CORE_COMPONENTS];
        sllpChecks.push({
          component: componentInfo.name,
          componentNumber: i,
          status: 'not_assessed',
          findings: [],
          recommendations: [`Add ${componentInfo.name} provisions per SLLP requirements`]
        });
      }
    }

    // Build transition checks
    const transitionChecks: ComplianceCheck[] = (parsed.transitionCompliance || []).map((c: any) => ({
      component: c.component,
      componentNumber: c.componentNumber,
      status: c.status || 'not_assessed',
      findings: c.findings || [],
      recommendations: c.recommendations || []
    }));

    // Calculate compliance score
    const allChecks = [...sllpChecks, ...transitionChecks];
    const compliantCount = allChecks.filter(c => c.status === 'compliant').length;
    const partialCount = allChecks.filter(c => c.status === 'partial').length;
    const totalChecks = allChecks.length;
    const complianceScore = Math.round(((compliantCount + partialCount * 0.5) / totalChecks) * 100);

    // Determine overall compliance
    let overallCompliance: 'compliant' | 'partial' | 'non_compliant';
    if (parsed.overallAssessment === 'compliant' || complianceScore >= 80) {
      overallCompliance = 'compliant';
    } else if (parsed.overallAssessment === 'partial' || complianceScore >= 50) {
      overallCompliance = 'partial';
    } else {
      overallCompliance = 'non_compliant';
    }

    // Collect all recommendations
    const allRecommendations = allChecks.flatMap(c => c.recommendations);

    return {
      success: true,
      overallCompliance,
      complianceScore,
      sllpChecks: sllpChecks.sort((a, b) => a.componentNumber - b.componentNumber),
      transitionChecks: transitionChecks.sort((a, b) => a.componentNumber - b.componentNumber),
      criticalGaps: parsed.criticalGaps || [],
      recommendations: [...new Set(allRecommendations)],
      summary: parsed.summary || `Document shows ${overallCompliance} compliance with SLLP/Transition Loan requirements (${complianceScore}%).`
    };

  } catch (e) {
    return createErrorResult(`Failed to parse response: ${e instanceof Error ? e.message : String(e)}`);
  }
}

function createErrorResult(error: string): LoanReviewResult {
  return {
    success: false,
    overallCompliance: 'non_compliant',
    complianceScore: 0,
    sllpChecks: [],
    transitionChecks: [],
    criticalGaps: [],
    recommendations: [],
    summary: '',
    error
  };
}

// ============================================
// QUICK COMPLIANCE CHECK (Rule-based, no AI)
// ============================================

export function quickComplianceCheck(documentText: string): {
  hasKPIs: boolean;
  hasSPTs: boolean;
  hasMarginRatchet: boolean;
  hasReporting: boolean;
  hasVerification: boolean;
  hasTransitionStrategy: boolean;
  hasUseOfProceeds: boolean;
  score: number;
  missing: string[];
} {
  const textLower = documentText.toLowerCase();

  const checks = {
    hasKPIs: /\b(kpi|key performance indicator|performance metric)/i.test(documentText),
    hasSPTs: /\b(spt|sustainability performance target|target.*reduction)/i.test(documentText),
    hasMarginRatchet: /\b(margin adjustment|margin ratchet|basis points.*reduction|bps)/i.test(documentText),
    hasReporting: /\b(annual report|sustainability report|compliance certificate)/i.test(documentText),
    hasVerification: /\b(verification|external review|third.party|auditor|assurance)/i.test(documentText),
    hasTransitionStrategy: /\b(transition strategy|transition plan|net.zero|decarboni)/i.test(documentText),
    hasUseOfProceeds: /\b(use of proceeds|eligible project|proceeds.*shall.*apply)/i.test(documentText)
  };

  const missing: string[] = [];
  if (!checks.hasKPIs) missing.push('KPI definitions');
  if (!checks.hasSPTs) missing.push('Sustainability Performance Targets');
  if (!checks.hasMarginRatchet) missing.push('Margin adjustment mechanism');
  if (!checks.hasReporting) missing.push('Reporting requirements');
  if (!checks.hasVerification) missing.push('Verification requirements');
  if (!checks.hasTransitionStrategy) missing.push('Transition strategy reference');
  if (!checks.hasUseOfProceeds) missing.push('Use of proceeds clause');

  const passedCount = Object.values(checks).filter(Boolean).length;
  const score = Math.round((passedCount / 7) * 100);

  return {
    ...checks,
    score,
    missing
  };
}
