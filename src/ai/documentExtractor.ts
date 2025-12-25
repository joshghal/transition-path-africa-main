// Document Extractor - Uses AI to extract project info from documents
// Multi-tier fallback: Groq Primary → Groq Secondary → ASI1

import type { ProjectInput, AfricanCountry, Sector } from '../types/index.js';
import { AFRICAN_COUNTRIES, SECTORS } from '../types/index.js';
import { callAI } from './apiHandler.js';

// ============================================
// EXTRACTION PROMPT
// ============================================

const EXTRACTION_PROMPT = `You are an expert at extracting structured data from project documents for African transition finance projects.

Extract the following information from the document. Return ONLY valid JSON, no other text.

Required fields:
- projectName: string (name of the project)
- country: one of [${AFRICAN_COUNTRIES.join(', ')}]
- sector: one of [${SECTORS.join(', ')}]
- projectType: string (e.g., "Solar PV utility-scale", "Wind farm", "Mining electrification")
- description: string (brief project description)
- totalCost: number (total project cost in USD, convert if needed)
- debtAmount: number (debt financing in USD, estimate 70% of total if not specified)
- equityAmount: number (equity in USD, estimate 30% of total if not specified)
- currentEmissions: { scope1: number, scope2: number, scope3?: number, unit: string }
  IMPORTANT: All emissions MUST be converted to tCO2e/year (tonnes CO2 equivalent per year).
  - If given in kt (kilotonnes), multiply by 1000
  - If given in Mt (megatonnes), multiply by 1,000,000
  - If given as total lifetime emissions, divide by project years to get annual
  - If clean energy project with no direct emissions, use 0
  - unit field should always be "tCO2e/year"
- targetEmissions: { scope1: number, scope2: number, scope3?: number, unit: string }
  Same conversion rules as currentEmissions. unit should always be "tCO2e/year"
- targetYear: number (target year for emissions reduction, default 2030)
- transitionStrategy: string (company's transition strategy/commitment)
- hasPublishedPlan: boolean (does the entity have a published transition plan?)
- thirdPartyVerification: boolean (is third-party verification mentioned?)

If a field cannot be determined from the document:
- For numbers: use reasonable estimates based on project type and size
- For booleans: use false
- For strings: use "Not specified" or make reasonable inference

Return format:
{
  "extracted": { ... ProjectInput fields ... },
  "confidence": "high" | "medium" | "low",
  "missingFields": ["list of fields that were estimated or missing"],
  "notes": "any important observations about the extraction"
}`;

// ============================================
// TYPES
// ============================================

export interface ExtractionResult {
  success: boolean;
  extracted?: Partial<ProjectInput>;
  confidence?: 'high' | 'medium' | 'low';
  missingFields?: string[];
  notes?: string;
  error?: string;
  provider?: string;  // Which AI provider was used
}

// ============================================
// MAIN EXTRACTION FUNCTION
// ============================================

export async function extractProjectFromDocument(
  documentText: string
): Promise<ExtractionResult> {
  // Basic input validation
  if (!documentText || documentText.trim().length < 50) {
    return {
      success: false,
      error: 'Document text too short for extraction (minimum 50 characters)'
    };
  }

  // Use centralized API handler with fallback
  const result = await callAI({
    systemPrompt: EXTRACTION_PROMPT,
    userPrompt: `Extract project information from this document:\n\n${documentText}`,
    temperature: 0.1,
    maxTokens: 2000,
    jsonMode: true
  });

  if (!result.success) {
    return {
      success: false,
      error: result.error || 'AI extraction failed',
      provider: result.provider
    };
  }

  if (!result.parsed) {
    return {
      success: false,
      error: 'Could not parse JSON from AI response',
      provider: result.provider
    };
  }

  // Parse the response structure
  const parsed = result.parsed;
  const extractedData = parsed.extracted || parsed;

  // Validate and normalize the extracted data
  const validated = validateExtractedData(extractedData);

  return {
    success: true,
    extracted: validated.data,
    confidence: parsed.confidence || 'medium',
    missingFields: [...(parsed.missingFields || []), ...validated.issues],
    notes: parsed.notes,
    provider: result.provider
  };
}

// ============================================
// DATA VALIDATION
// ============================================

function validateExtractedData(data: Partial<ProjectInput>): { data: Partial<ProjectInput>; issues: string[] } {
  const issues: string[] = [];
  const validated = { ...data };

  // Validate country
  if (validated.country) {
    const countryLower = String(validated.country).toLowerCase().replace(/\s+/g, '_');
    if (!AFRICAN_COUNTRIES.includes(countryLower as AfricanCountry)) {
      // Try to match
      const match = AFRICAN_COUNTRIES.find(c =>
        countryLower.includes(c) || c.includes(countryLower)
      );
      if (match) {
        validated.country = match;
      } else {
        issues.push(`Country "${validated.country}" not recognized, defaulting to kenya`);
        validated.country = 'kenya';
      }
    } else {
      validated.country = countryLower as AfricanCountry;
    }
  }

  // Validate sector
  if (validated.sector) {
    const sectorLower = String(validated.sector).toLowerCase();
    if (!SECTORS.includes(sectorLower as Sector)) {
      const match = SECTORS.find(s =>
        sectorLower.includes(s) || s.includes(sectorLower)
      );
      if (match) {
        validated.sector = match;
      } else {
        issues.push(`Sector "${validated.sector}" not recognized, defaulting to energy`);
        validated.sector = 'energy';
      }
    } else {
      validated.sector = sectorLower as Sector;
    }
  }

  // Validate numbers
  if (typeof validated.totalCost === 'string') {
    validated.totalCost = parseMoneyString(validated.totalCost);
  }
  if (typeof validated.debtAmount === 'string') {
    validated.debtAmount = parseMoneyString(validated.debtAmount);
  }
  if (typeof validated.equityAmount === 'string') {
    validated.equityAmount = parseMoneyString(validated.equityAmount);
  }

  // Handle cases where AI returned amounts in millions (e.g., 75 instead of 75000000)
  if (validated.totalCost && validated.totalCost < 100000) {
    validated.totalCost = validated.totalCost * 1_000_000;
    issues.push('Converted totalCost from millions to USD');
  }
  if (validated.debtAmount && validated.debtAmount < 100000) {
    validated.debtAmount = validated.debtAmount * 1_000_000;
  }
  if (validated.equityAmount && validated.equityAmount < 100000) {
    validated.equityAmount = validated.equityAmount * 1_000_000;
  }

  // Ensure debt + equity = total (approximately)
  if (validated.totalCost && (!validated.debtAmount || !validated.equityAmount)) {
    validated.debtAmount = validated.debtAmount || validated.totalCost * 0.7;
    validated.equityAmount = validated.equityAmount || validated.totalCost * 0.3;
    issues.push('Estimated debt/equity split as 70/30');
  }

  // Validate emissions objects
  if (validated.currentEmissions) {
    validated.currentEmissions = normalizeEmissions(validated.currentEmissions);
  }
  if (validated.targetEmissions) {
    validated.targetEmissions = normalizeEmissions(validated.targetEmissions);
  }

  // Validate target year
  if (validated.targetYear) {
    const year = Number(validated.targetYear);
    if (year < 2025 || year > 2060) {
      validated.targetYear = 2030;
      issues.push('Target year out of range, defaulting to 2030');
    } else {
      validated.targetYear = year;
    }
  }

  return { data: validated, issues };
}

function parseMoneyString(value: string): number {
  const cleaned = value.replace(/[$,]/g, '').toLowerCase();

  let multiplier = 1;
  if (cleaned.includes('b') || cleaned.includes('billion')) {
    multiplier = 1_000_000_000;
  } else if (cleaned.includes('m') || cleaned.includes('million')) {
    multiplier = 1_000_000;
  } else if (cleaned.includes('k') || cleaned.includes('thousand')) {
    multiplier = 1_000;
  }

  const numMatch = cleaned.match(/[\d.]+/);
  if (numMatch) {
    return parseFloat(numMatch[0]) * multiplier;
  }

  return 0;
}

function normalizeEmissions(emissions: unknown): { scope1: number; scope2: number; scope3?: number; unit: string } {
  if (typeof emissions !== 'object' || emissions === null) {
    return { scope1: 0, scope2: 0, unit: 'tCO2e/year' };
  }

  const e = emissions as Record<string, unknown>;

  let scope1 = Number(e.scope1) || 0;
  let scope2 = Number(e.scope2) || 0;
  let scope3 = e.scope3 ? Number(e.scope3) : undefined;

  const unitStr = String(e.unit || '').toLowerCase();

  // Convert from kilotonnes if needed
  if (unitStr.includes('kt') || unitStr.includes('kilotonne')) {
    scope1 *= 1000;
    scope2 *= 1000;
    if (scope3) scope3 *= 1000;
  }

  // Convert from megatonnes if needed
  if (unitStr.includes('mt') || unitStr.includes('megatonne')) {
    scope1 *= 1_000_000;
    scope2 *= 1_000_000;
    if (scope3) scope3 *= 1_000_000;
  }

  return {
    scope1,
    scope2,
    scope3,
    unit: 'tCO2e/year'
  };
}

// ============================================
// QUICK EXTRACTION (Uses same fallback chain)
// ============================================

export async function quickExtract(
  documentText: string
): Promise<{ country?: string; sector?: string; size?: number; summary?: string; error?: string }> {
  const result = await callAI({
    systemPrompt: 'Extract project info briefly. Return JSON only.',
    userPrompt: `Extract from this document and return JSON only:
- country (African country)
- sector (energy/mining/agriculture/transport/manufacturing)
- size (project cost in USD as number)
- summary (one sentence)

Document: ${documentText.substring(0, 2000)}`,
    temperature: 0.1,
    maxTokens: 500,
    jsonMode: true
  });

  if (result.success && result.parsed) {
    return result.parsed;
  }

  return { error: result.error || 'Quick extraction failed' };
}
