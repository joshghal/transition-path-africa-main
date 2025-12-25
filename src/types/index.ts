// TransitionPath Africa - Core Type Definitions

// ============================================
// ENUMS & CONSTANTS
// ============================================

// LIMITATION: Only 7 countries currently supported with full data (country profiles, DFI eligibility, NDC targets).
// Unsupported countries will default to 'kenya' during document extraction.
// TODO: Add Zambia, DRC, Mozambique, Ethiopia, Senegal, Côte d'Ivoire for broader coverage.
export const AFRICAN_COUNTRIES = [
  'kenya', 'nigeria', 'south_africa', 'tanzania', 'ghana', 'egypt', 'morocco'
] as const;
export type AfricanCountry = typeof AFRICAN_COUNTRIES[number];

export const SECTORS = [
  'energy', 'mining', 'agriculture', 'transport', 'manufacturing'
] as const;
export type Sector = typeof SECTORS[number];

export const DFI_IDS = [
  'ifc', 'afdb', 'fmo', 'deg', 'bii', 'proparco', 'dfc'
] as const;
export type DFIId = typeof DFI_IDS[number];

export type RiskLevel = 'low' | 'medium' | 'high';
export type EligibilityStatus = 'eligible' | 'partial' | 'ineligible';

// ============================================
// PROJECT INPUT SCHEMA
// ============================================

export interface EmissionsData {
  scope1: number;  // tCO2e/year
  scope2: number;
  scope3?: number;
}

export interface ProjectTimeline {
  constructionStart?: string;
  operationsStart?: string;
  projectLife: number; // years
}

export interface ProjectInput {
  // Basic Info
  projectName: string;
  country: AfricanCountry;
  sector: Sector;
  projectType: string;
  description: string;

  // Financials (USD)
  totalCost: number;
  debtAmount: number;
  equityAmount: number;

  // Transition Info
  currentEmissions: EmissionsData;
  targetEmissions: EmissionsData;
  targetYear: number;

  // Strategy
  transitionStrategy: string;
  hasPublishedPlan: boolean;
  thirdPartyVerification: boolean;

  // Project Details
  technology?: string;
  timeline?: ProjectTimeline;
}

// ============================================
// LMA FRAMEWORK
// ============================================

export interface LMAComponent {
  id: number;
  name: string;
  description: string;
  maxScore: number;
  criteria: LMACriterion[];
}

export interface LMACriterion {
  id: string;
  description: string;
  weight: number;
  checkFn?: (project: ProjectInput) => CriterionResult;
}

export interface CriterionResult {
  met: boolean;
  score: number;
  feedback: string;
}

export interface ComponentScore {
  componentId: number;
  componentName: string;
  score: number;
  maxScore: number;
  percentage: number;
  criteria: CriterionResult[];
  feedback: string[];
}

// ============================================
// DFI DATABASE
// ============================================

export interface DFI {
  id: DFIId;
  name: string;
  fullName: string;
  country: string;

  // Financing Parameters
  minSize?: number;        // USD (undefined = no minimum)
  maxSize?: number;        // USD (undefined = no maximum)
  maxParticipation?: number; // percentage of project cost
  loanTenor?: string;      // typical tenor range

  // Eligibility
  eligibleCountries: AfricanCountry[] | 'all';
  eligibleSectors: Sector[] | 'all';

  // Requirements
  keyRequirements: string[];
  climateTarget?: string;

  // Programs
  specialPrograms?: string[];

  // Notes
  notes?: string;

  // Source
  sourceUrl?: string;
}

export interface DFIMatch {
  dfi: DFI;
  matchScore: number;       // 0-100
  matchReasons: string[];
  concerns: string[];
  recommendedRole: 'senior' | 'subordinated' | 'mezzanine' | 'equity' | 'guarantee';
  estimatedSize?: {
    min: number;
    max: number;
  };
}

// ============================================
// COUNTRY PROFILES
// ============================================

export interface CountryProfile {
  id: AfricanCountry;
  name: string;
  region: 'east_africa' | 'west_africa' | 'southern_africa' | 'north_africa';

  // Regulatory
  regulatoryFramework: string;
  legalSystem: 'common_law' | 'civil_law' | 'mixed';
  relevantLaws: string[];

  // Currency & FX
  currency: string;
  currencyCode: string;
  fxConsiderations: string[];
  exchangeControlNotes?: string;

  // Energy Landscape
  gridOperator?: string;
  ppaFramework?: string;
  renewableTargets?: string;

  // Risk
  sovereignRating?: string;
  politicalRiskLevel: RiskLevel;

  // NDC
  ndcTarget?: string;
  ndcBaselineYear?: number;
  ndcTargetYear?: number;

  // Notes
  specialConsiderations?: string[];
}

// ============================================
// SECTOR & KPIs
// ============================================

export interface SectorPathway {
  sector: Sector;
  description: string;
  transitionPath: string;
  sbtiAligned: boolean;
  parisAligned: boolean;
  typicalProjectTypes: string[];
}

export interface KPI {
  id: string;
  name: string;
  unit: string;
  sector: Sector;
  description: string;
  isScienceBased: boolean;
  ambitionGuidance: string;
  dataRequirements: string[];
}

export interface KPIRecommendation {
  kpi: KPI;
  relevanceScore: number;  // 0-100
  baselineValue?: number;
  suggestedTarget?: number;
  rationale: string;
}

// ============================================
// GREENWASHING DETECTION
// ============================================

export interface RedFlag {
  id: string;
  category: 'commitment' | 'scope' | 'ambition' | 'verification' | 'technology' | 'baseline';
  severity: RiskLevel;
  description: string;
  recommendation: string;
}

export interface GreenwashingAssessment {
  overallRisk: RiskLevel;
  riskScore: number;  // 0-100 (higher = more risk)
  redFlags: RedFlag[];
  positiveIndicators: string[];
  recommendations: string[];
}

// ============================================
// SBTI & PARIS ALIGNMENT
// ============================================

export interface SBTiAssessment {
  scope1Aligned: boolean;
  scope2Aligned: boolean;
  scope3Aligned: boolean;
  scope3MaterialCategories: string[];
  targetMethodology?: 'linear' | 'low_carbon_share' | 'asset_decarbonization';
  supplierEngagementRequired: boolean;
  feedback: string[];
}

export interface ParisAlignment {
  article2_1c_aligned: boolean;  // Finance flow consistency
  article4_ndcAligned: boolean;  // NDC alignment
  article6_carbonMarket?: boolean; // Using Article 6 mechanisms
  article9_climateFinance: boolean; // DFI/climate finance
  article13_transparency: boolean; // Reporting/MRV capability
  feedback: string[];
}

// ============================================
// TARGET AMBITION ASSESSMENT
// ============================================

export interface TargetAmbitionAssessment {
  isAmbitious: boolean;
  actualReduction: number;       // % reduction from baseline
  requiredReduction: number;     // % required for 1.5°C pathway
  gap: number;                   // % shortfall (negative if exceeding)
  sectorBenchmarks: SectorBenchmarkComparison[];
  feedback: string[];
}

export interface SectorBenchmarkComparison {
  metric: string;
  unit: string;
  projectValue?: number | string;
  benchmark2030: number | string;
  benchmark2050: number | string;
  status: 'exceeds' | 'meets' | 'below' | 'not_assessed';
  source: string;
}

// ============================================
// BLENDED FINANCE STRUCTURE
// ============================================

export interface BlendedStructure {
  seniorDebt: {
    percentage: number;
    sources: string[];
    estimatedRate?: string;
  };
  subordinatedDebt?: {
    percentage: number;
    sources: string[];
  };
  mezzanine?: {
    percentage: number;
    sources: string[];
  };
  equity: {
    percentage: number;
    sources: string[];
  };
  guarantees?: {
    type: string;
    provider: string;
    coverage: string;
  }[];
  diagram?: string;  // ASCII diagram
}

// ============================================
// DOCUMENTATION CHECKLIST
// ============================================

export interface DocumentCategory {
  category: string;
  documents: DocumentItem[];
}

export interface DocumentItem {
  name: string;
  required: boolean;
  description: string;
  dfiSpecific?: DFIId[];
  countrySpecific?: AfricanCountry[];
}

export interface DocumentChecklist {
  corporate: DocumentItem[];
  project: DocumentItem[];
  financial: DocumentItem[];
  environmental: DocumentItem[];
  transition: DocumentItem[];
  countrySpecific: DocumentItem[];
}

// ============================================
// ASSESSMENT OUTPUT
// ============================================

export interface AssessmentResult {
  // Project Info
  projectName: string;
  country: AfricanCountry;
  sector: Sector;

  // Overall Status
  eligibilityStatus: EligibilityStatus;
  overallScore: number;  // 0-100

  // LMA Component Scores
  components: {
    strategyAlignment: ComponentScore;
    useOfProceeds: ComponentScore;
    projectSelection: ComponentScore;
    proceedsManagement: ComponentScore;
    reporting: ComponentScore;
  };

  // Compliance Checks
  sbtiAssessment: SBTiAssessment;
  parisAlignment: ParisAlignment;
  targetAmbition: TargetAmbitionAssessment;

  // KPIs
  recommendedKPIs: KPIRecommendation[];

  // Risk Assessment
  greenwashingRisk: GreenwashingAssessment;

  // Improvements
  requiredImprovements: string[];
  suggestedEnhancements: string[];

  // DFI Matching
  eligibleDFIs: DFIMatch[];
  recommendedStructure: BlendedStructure;

  // Documentation
  requiredDocuments: DocumentChecklist;

  // Next Steps
  nextSteps: string[];

  // Meta
  assessmentDate: string;
  assessmentVersion: string;
}

// ============================================
// MCP TOOL SCHEMAS
// ============================================

export interface ToolResult {
  success: boolean;
  data?: unknown;
  error?: string;
}
