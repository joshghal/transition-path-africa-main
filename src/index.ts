// TransitionPath Africa - MCP Server
// Make African transition projects bankable

import 'dotenv/config';
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import type { ProjectInput, AfricanCountry, Sector } from './types/index.js';
import { AFRICAN_COUNTRIES, SECTORS } from './types/index.js';
import { validateProject, quickAssess } from './engines/validator.js';
import { matchDFIs, getDFIRequirements, getTopDFIsForCountry } from './engines/dfiMatcher.js';
import { detectGreenwashing, quickGreenwashCheck } from './engines/greenwashDetector.js';
import { getKPIsForSector, recommendKPIs, getSectorPathway } from './data/sectors.js';
import { getCountryProfile, getCountryRequirements } from './data/countries.js';
import { DFI_DATABASE } from './data/dfis.js';
import { assessSBTiAlignment, assessParisAlignment } from './data/standards.js';
import { extractProjectFromDocument, quickExtract } from './ai/documentExtractor.js';
import {
  isTargetAmbitious,
  getSectorBenchmarks,
  SBTI_BENCHMARKS,
  SECTOR_BENCHMARKS
} from './data/baselineMetrics.js';
import {
  CLAUSE_TEMPLATES,
  SCHEDULE_TEMPLATES,
  SLLP_CORE_COMPONENTS,
  TRANSITION_LOAN_COMPONENTS,
  MARGIN_RATCHET_PRESETS,
  getClausesByCategory,
  getClauseById,
  fillClauseTemplate
} from './data/loanClauses.js';
import { generateKPISchedule, generateKPIScheduleRuleBased } from './ai/kpiGenerator.js';
import { reviewLoanAgreement, quickComplianceCheck } from './ai/loanReviewer.js';

// ============================================
// MCP SERVER SETUP
// ============================================

const server = new Server(
  {
    name: "transitionpath-africa",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// ============================================
// TOOL DEFINITIONS
// ============================================

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "assess_project",
        description: "Comprehensive assessment of an African transition project against LMA Transition Loan Guide, SBTi, and Paris Agreement requirements. Returns eligibility status, component scores, DFI matches, KPI recommendations, greenwashing risk, and documentation checklist.",
        inputSchema: {
          type: "object",
          properties: {
            projectName: {
              type: "string",
              description: "Name of the project"
            },
            country: {
              type: "string",
              enum: AFRICAN_COUNTRIES,
              description: "African country where project is located"
            },
            sector: {
              type: "string",
              enum: SECTORS,
              description: "Project sector"
            },
            projectType: {
              type: "string",
              description: "Specific type of project (e.g., 'Solar PV utility-scale', 'Wind farm')"
            },
            description: {
              type: "string",
              description: "Detailed project description"
            },
            totalCost: {
              type: "number",
              description: "Total project cost in USD"
            },
            debtAmount: {
              type: "number",
              description: "Debt financing amount in USD"
            },
            equityAmount: {
              type: "number",
              description: "Equity amount in USD"
            },
            currentEmissions: {
              type: "object",
              properties: {
                scope1: { type: "number", description: "Scope 1 emissions in tCO2e/year" },
                scope2: { type: "number", description: "Scope 2 emissions in tCO2e/year" },
                scope3: { type: "number", description: "Scope 3 emissions in tCO2e/year (if material)" }
              },
              required: ["scope1", "scope2"]
            },
            targetEmissions: {
              type: "object",
              properties: {
                scope1: { type: "number", description: "Target Scope 1 emissions in tCO2e/year" },
                scope2: { type: "number", description: "Target Scope 2 emissions in tCO2e/year" },
                scope3: { type: "number", description: "Target Scope 3 emissions in tCO2e/year" }
              },
              required: ["scope1", "scope2"]
            },
            targetYear: {
              type: "number",
              description: "Target year for emissions reduction (e.g., 2030)"
            },
            transitionStrategy: {
              type: "string",
              description: "Description of the entity's transition strategy"
            },
            hasPublishedPlan: {
              type: "boolean",
              description: "Whether the entity has a published transition plan"
            },
            thirdPartyVerification: {
              type: "boolean",
              description: "Whether third-party verification is in place or planned"
            }
          },
          required: [
            "projectName", "country", "sector", "projectType", "description",
            "totalCost", "debtAmount", "equityAmount",
            "currentEmissions", "targetEmissions", "targetYear",
            "transitionStrategy", "hasPublishedPlan", "thirdPartyVerification"
          ]
        }
      },
      {
        name: "quick_eligibility_check",
        description: "Quick check of transition loan eligibility. Returns a simple yes/no with score and summary.",
        inputSchema: {
          type: "object",
          properties: {
            projectName: { type: "string" },
            country: { type: "string", enum: AFRICAN_COUNTRIES },
            sector: { type: "string", enum: SECTORS },
            projectType: { type: "string" },
            description: { type: "string" },
            totalCost: { type: "number" },
            debtAmount: { type: "number" },
            equityAmount: { type: "number" },
            currentEmissions: {
              type: "object",
              properties: {
                scope1: { type: "number" },
                scope2: { type: "number" },
                scope3: { type: "number" }
              }
            },
            targetEmissions: {
              type: "object",
              properties: {
                scope1: { type: "number" },
                scope2: { type: "number" },
                scope3: { type: "number" }
              }
            },
            targetYear: { type: "number" },
            transitionStrategy: { type: "string" },
            hasPublishedPlan: { type: "boolean" },
            thirdPartyVerification: { type: "boolean" }
          },
          required: ["projectName", "country", "sector", "totalCost", "currentEmissions", "targetEmissions"]
        }
      },
      {
        name: "match_dfis",
        description: "Match a project with eligible Development Finance Institutions (DFIs). Returns ranked list of DFIs with match scores, reasons, and recommended participation structure.",
        inputSchema: {
          type: "object",
          properties: {
            country: { type: "string", enum: AFRICAN_COUNTRIES },
            sector: { type: "string", enum: SECTORS },
            projectSizeUSD: { type: "number", description: "Total project size in USD" },
            description: { type: "string", description: "Brief project description" }
          },
          required: ["country", "sector", "projectSizeUSD"]
        }
      },
      {
        name: "check_greenwashing",
        description: "Assess greenwashing risk for a project's transition claims. Returns risk level, red flags, and recommendations.",
        inputSchema: {
          type: "object",
          properties: {
            projectName: { type: "string" },
            sector: { type: "string", enum: SECTORS },
            description: { type: "string" },
            transitionStrategy: { type: "string" },
            hasPublishedPlan: { type: "boolean" },
            thirdPartyVerification: { type: "boolean" },
            currentEmissions: {
              type: "object",
              properties: {
                scope1: { type: "number" },
                scope2: { type: "number" },
                scope3: { type: "number" }
              }
            },
            targetEmissions: {
              type: "object",
              properties: {
                scope1: { type: "number" },
                scope2: { type: "number" },
                scope3: { type: "number" }
              }
            },
            targetYear: { type: "number" }
          },
          required: ["sector", "transitionStrategy", "currentEmissions", "targetEmissions"]
        }
      },
      {
        name: "recommend_kpis",
        description: "Get recommended Key Performance Indicators (KPIs) for a transition project based on sector and project type.",
        inputSchema: {
          type: "object",
          properties: {
            sector: { type: "string", enum: SECTORS },
            projectDescription: { type: "string", description: "Description of the project" }
          },
          required: ["sector"]
        }
      },
      {
        name: "get_country_profile",
        description: "Get detailed country profile including regulatory framework, FX considerations, PPA framework, and NDC targets.",
        inputSchema: {
          type: "object",
          properties: {
            country: { type: "string", enum: AFRICAN_COUNTRIES }
          },
          required: ["country"]
        }
      },
      {
        name: "get_dfi_info",
        description: "Get detailed information about a specific DFI including eligibility criteria, size ranges, and special programs.",
        inputSchema: {
          type: "object",
          properties: {
            dfiId: {
              type: "string",
              enum: ["ifc", "afdb", "fmo", "deg", "bii", "proparco", "dfc"],
              description: "DFI identifier"
            }
          },
          required: ["dfiId"]
        }
      },
      {
        name: "get_sector_pathway",
        description: "Get the decarbonization pathway and typical project types for a sector.",
        inputSchema: {
          type: "object",
          properties: {
            sector: { type: "string", enum: SECTORS }
          },
          required: ["sector"]
        }
      },
      {
        name: "check_sbti_alignment",
        description: "Check project alignment with SBTi Net-Zero Standard V2 requirements.",
        inputSchema: {
          type: "object",
          properties: {
            sector: { type: "string", enum: SECTORS },
            currentEmissions: {
              type: "object",
              properties: {
                scope1: { type: "number" },
                scope2: { type: "number" },
                scope3: { type: "number" }
              }
            },
            targetEmissions: {
              type: "object",
              properties: {
                scope1: { type: "number" },
                scope2: { type: "number" },
                scope3: { type: "number" }
              }
            },
            targetYear: { type: "number" },
            transitionStrategy: { type: "string" }
          },
          required: ["sector", "currentEmissions", "targetEmissions"]
        }
      },
      {
        name: "list_dfis_for_country",
        description: "List all DFIs active in a specific African country.",
        inputSchema: {
          type: "object",
          properties: {
            country: { type: "string", enum: AFRICAN_COUNTRIES }
          },
          required: ["country"]
        }
      },
      {
        name: "extract_project_info",
        description: "Extract structured project information from a document using AI (Groq/Llama). Takes unstructured text (project description, info memo, proposal) and returns structured data ready for assessment.",
        inputSchema: {
          type: "object",
          properties: {
            documentText: {
              type: "string",
              description: "The document text to extract project information from"
            },
            autoAssess: {
              type: "boolean",
              description: "If true, automatically run full assessment on extracted data"
            }
          },
          required: ["documentText"]
        }
      },
      {
        name: "check_target_ambition",
        description: "Check if project emissions reduction targets are ambitious enough to meet SBTi 1.5°C pathway requirements. Returns comparison against science-based benchmarks.",
        inputSchema: {
          type: "object",
          properties: {
            sector: {
              type: "string",
              enum: SECTORS,
              description: "Project sector for sector-specific benchmarks"
            },
            currentEmissions: {
              type: "number",
              description: "Current total emissions in tCO2e/year (sum of Scope 1+2+3)"
            },
            targetEmissions: {
              type: "number",
              description: "Target total emissions in tCO2e/year (sum of Scope 1+2+3)"
            },
            targetYear: {
              type: "number",
              description: "Target year for emissions reduction (e.g., 2030, 2050)"
            }
          },
          required: ["sector", "currentEmissions", "targetEmissions", "targetYear"]
        }
      },
      {
        name: "get_sector_benchmarks",
        description: "Get SBTi and IEA sector-specific decarbonization benchmarks. Returns current averages and 1.5°C-aligned targets for 2030 and 2050.",
        inputSchema: {
          type: "object",
          properties: {
            sector: {
              type: "string",
              enum: SECTORS,
              description: "Sector to get benchmarks for"
            }
          },
          required: ["sector"]
        }
      },
      // ============================================
      // STEP 4: LOAN DOCUMENTATION TOOLS
      // ============================================
      {
        name: "generate_kpi_schedule",
        description: "Generate a KPI/SPT schedule for a transition loan. Uses AI + SBTi benchmarks to create bankable KPI definitions, annual targets, margin ratchet, and science-based alignment references.",
        inputSchema: {
          type: "object",
          properties: {
            projectName: { type: "string", description: "Name of the project" },
            borrower: { type: "string", description: "Name of the borrower entity" },
            sector: { type: "string", enum: SECTORS, description: "Project sector" },
            country: { type: "string", enum: AFRICAN_COUNTRIES, description: "Project country" },
            description: { type: "string", description: "Brief project description" },
            currentEmissions: {
              type: "object",
              properties: {
                scope1: { type: "number", description: "Current Scope 1 emissions (tCO2e/year)" },
                scope2: { type: "number", description: "Current Scope 2 emissions (tCO2e/year)" },
                scope3: { type: "number", description: "Current Scope 3 emissions (tCO2e/year)" }
              },
              required: ["scope1", "scope2"]
            },
            targetYear: { type: "number", description: "Target year for emissions reduction (e.g., 2030)" },
            useAI: { type: "boolean", description: "Use AI for customized KPIs (default: true). Set false for rule-based generation." }
          },
          required: ["projectName", "borrower", "sector", "country", "currentEmissions", "targetYear"]
        }
      },
      {
        name: "get_loan_clauses",
        description: "Get LMA/SLLP-compliant clause templates for transition loan documentation. Returns templates for KPIs, SPTs, margin adjustment, reporting, verification, and use of proceeds.",
        inputSchema: {
          type: "object",
          properties: {
            category: {
              type: "string",
              enum: ["kpi", "spt", "margin", "reporting", "verification", "use_of_proceeds", "general", "all"],
              description: "Category of clauses to retrieve"
            },
            clauseId: {
              type: "string",
              description: "Specific clause ID to retrieve (optional)"
            },
            fillVariables: {
              type: "object",
              description: "Variables to fill in the template (optional)"
            }
          },
          required: ["category"]
        }
      },
      {
        name: "review_loan_agreement",
        description: "Review a loan document for SLLP and Transition Loan compliance. Uses AI to analyze against LMA 5 Core Components and identify gaps.",
        inputSchema: {
          type: "object",
          properties: {
            documentText: {
              type: "string",
              description: "The loan document text to review"
            },
            quickCheck: {
              type: "boolean",
              description: "Use quick rule-based check instead of full AI review (faster, less detailed)"
            }
          },
          required: ["documentText"]
        }
      },
      {
        name: "get_sllp_requirements",
        description: "Get the 5 core SLLP components and Transition Loan requirements with detailed guidance.",
        inputSchema: {
          type: "object",
          properties: {
            includeTransition: {
              type: "boolean",
              description: "Include transition loan specific requirements (default: true)"
            }
          }
        }
      }
    ]
  };
});

// ============================================
// TOOL HANDLERS
// ============================================

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "assess_project": {
        const project = args as unknown as ProjectInput;
        const result = validateProject(project);
        return {
          content: [{
            type: "text",
            text: JSON.stringify(result, null, 2)
          }]
        };
      }

      case "quick_eligibility_check": {
        const project = args as unknown as ProjectInput;
        // Fill in defaults for missing optional fields
        const fullProject: ProjectInput = {
          projectName: project.projectName || 'Unnamed Project',
          country: project.country,
          sector: project.sector,
          projectType: project.projectType || project.sector,
          description: project.description || '',
          totalCost: project.totalCost,
          debtAmount: project.debtAmount || project.totalCost * 0.7,
          equityAmount: project.equityAmount || project.totalCost * 0.3,
          currentEmissions: project.currentEmissions,
          targetEmissions: project.targetEmissions,
          targetYear: project.targetYear || 2030,
          transitionStrategy: project.transitionStrategy || '',
          hasPublishedPlan: project.hasPublishedPlan || false,
          thirdPartyVerification: project.thirdPartyVerification || false
        };
        const result = quickAssess(fullProject);
        return {
          content: [{
            type: "text",
            text: JSON.stringify(result, null, 2)
          }]
        };
      }

      case "match_dfis": {
        const { country, sector, projectSizeUSD, description } = args as {
          country: AfricanCountry;
          sector: Sector;
          projectSizeUSD: number;
          description?: string;
        };

        const project: ProjectInput = {
          projectName: 'DFI Matching Query',
          country,
          sector,
          projectType: sector,
          description: description || '',
          totalCost: projectSizeUSD,
          debtAmount: projectSizeUSD * 0.7,
          equityAmount: projectSizeUSD * 0.3,
          currentEmissions: { scope1: 1000, scope2: 500 },
          targetEmissions: { scope1: 500, scope2: 250 },
          targetYear: 2030,
          transitionStrategy: 'Transition project',
          hasPublishedPlan: false,
          thirdPartyVerification: false
        };

        const matches = matchDFIs(project);
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              totalMatches: matches.length,
              matches: matches.map(m => ({
                dfi: m.dfi.name,
                fullName: m.dfi.fullName,
                matchScore: m.matchScore,
                reasons: m.matchReasons,
                concerns: m.concerns,
                recommendedRole: m.recommendedRole,
                estimatedSize: m.estimatedSize,
                requirements: m.dfi.keyRequirements,
                programs: m.dfi.specialPrograms
              }))
            }, null, 2)
          }]
        };
      }

      case "check_greenwashing": {
        const input = args as {
          projectName?: string;
          sector: Sector;
          description?: string;
          transitionStrategy: string;
          hasPublishedPlan?: boolean;
          thirdPartyVerification?: boolean;
          currentEmissions: { scope1: number; scope2: number; scope3?: number };
          targetEmissions: { scope1: number; scope2: number; scope3?: number };
          targetYear?: number;
        };

        const project: ProjectInput = {
          projectName: input.projectName || 'Greenwash Check',
          country: 'kenya', // Default for greenwash check
          sector: input.sector,
          projectType: input.sector,
          description: input.description || '',
          totalCost: 0,
          debtAmount: 0,
          equityAmount: 0,
          currentEmissions: input.currentEmissions,
          targetEmissions: input.targetEmissions,
          targetYear: input.targetYear || 2030,
          transitionStrategy: input.transitionStrategy,
          hasPublishedPlan: input.hasPublishedPlan || false,
          thirdPartyVerification: input.thirdPartyVerification || false
        };

        const result = detectGreenwashing(project);
        return {
          content: [{
            type: "text",
            text: JSON.stringify(result, null, 2)
          }]
        };
      }

      case "recommend_kpis": {
        const { sector, projectDescription } = args as { sector: Sector; projectDescription?: string };
        const kpis = projectDescription
          ? recommendKPIs(sector, projectDescription)
          : getKPIsForSector(sector);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              sector,
              kpis: kpis.map(kpi => ({
                id: kpi.id,
                name: kpi.name,
                unit: kpi.unit,
                description: kpi.description,
                isScienceBased: kpi.isScienceBased,
                ambitionGuidance: kpi.ambitionGuidance,
                dataRequirements: kpi.dataRequirements
              }))
            }, null, 2)
          }]
        };
      }

      case "get_country_profile": {
        const { country } = args as { country: AfricanCountry };
        const profile = getCountryProfile(country);
        const requirements = getCountryRequirements(country);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              profile,
              requirements
            }, null, 2)
          }]
        };
      }

      case "get_dfi_info": {
        const { dfiId } = args as { dfiId: string };
        const dfi = DFI_DATABASE.find(d => d.id === dfiId);

        if (!dfi) {
          return {
            content: [{
              type: "text",
              text: JSON.stringify({ error: `DFI not found: ${dfiId}` })
            }]
          };
        }

        return {
          content: [{
            type: "text",
            text: JSON.stringify(dfi, null, 2)
          }]
        };
      }

      case "get_sector_pathway": {
        const { sector } = args as { sector: Sector };
        const pathway = getSectorPathway(sector);
        const kpis = getKPIsForSector(sector);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              pathway,
              availableKPIs: kpis.map(k => ({ id: k.id, name: k.name, unit: k.unit }))
            }, null, 2)
          }]
        };
      }

      case "check_sbti_alignment": {
        const input = args as {
          sector: Sector;
          currentEmissions: { scope1: number; scope2: number; scope3?: number };
          targetEmissions: { scope1: number; scope2: number; scope3?: number };
          targetYear?: number;
          transitionStrategy?: string;
        };

        const project: ProjectInput = {
          projectName: 'SBTi Check',
          country: 'kenya',
          sector: input.sector,
          projectType: input.sector,
          description: '',
          totalCost: 0,
          debtAmount: 0,
          equityAmount: 0,
          currentEmissions: input.currentEmissions,
          targetEmissions: input.targetEmissions,
          targetYear: input.targetYear || 2030,
          transitionStrategy: input.transitionStrategy || '',
          hasPublishedPlan: false,
          thirdPartyVerification: false
        };

        const sbti = assessSBTiAlignment(project);
        const paris = assessParisAlignment(project);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              sbtiAlignment: sbti,
              parisAlignment: paris
            }, null, 2)
          }]
        };
      }

      case "list_dfis_for_country": {
        const { country } = args as { country: AfricanCountry };
        const topDFIs = getTopDFIsForCountry(country, 7);
        const countryProfile = getCountryProfile(country);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              country: countryProfile?.name || country,
              region: countryProfile?.region,
              politicalRisk: countryProfile?.politicalRiskLevel,
              activeDFIs: topDFIs.map(dfi => ({
                id: dfi.id,
                name: dfi.name,
                fullName: dfi.fullName,
                minSize: dfi.minSize ? `$${(dfi.minSize / 1_000_000).toFixed(1)}M` : 'No minimum',
                maxParticipation: dfi.maxParticipation ? `${dfi.maxParticipation}%` : 'Varies',
                climateTarget: dfi.climateTarget,
                specialPrograms: dfi.specialPrograms?.slice(0, 3)
              }))
            }, null, 2)
          }]
        };
      }

      case "extract_project_info": {
        const { documentText, autoAssess } = args as { documentText: string; autoAssess?: boolean };

        // Extract project info from document using Groq/Llama
        const extraction = await extractProjectFromDocument(documentText);

        if (!extraction.success) {
          return {
            content: [{
              type: "text",
              text: JSON.stringify({
                success: false,
                error: extraction.error
              }, null, 2)
            }]
          };
        }

        // If autoAssess is true and we have enough data, run full assessment
        let assessment = null;
        if (autoAssess && extraction.extracted) {
          const projectData = extraction.extracted as ProjectInput;
          // Check if we have minimum required fields
          if (projectData.country && projectData.sector && projectData.totalCost) {
            // Fill in defaults for missing fields
            const fullProject: ProjectInput = {
              projectName: projectData.projectName || 'Extracted Project',
              country: projectData.country,
              sector: projectData.sector,
              projectType: projectData.projectType || projectData.sector,
              description: projectData.description || '',
              totalCost: projectData.totalCost,
              debtAmount: projectData.debtAmount || projectData.totalCost * 0.7,
              equityAmount: projectData.equityAmount || projectData.totalCost * 0.3,
              currentEmissions: projectData.currentEmissions || { scope1: 0, scope2: 0 },
              targetEmissions: projectData.targetEmissions || { scope1: 0, scope2: 0 },
              targetYear: projectData.targetYear || 2030,
              transitionStrategy: projectData.transitionStrategy || '',
              hasPublishedPlan: projectData.hasPublishedPlan || false,
              thirdPartyVerification: projectData.thirdPartyVerification || false
            };
            assessment = validateProject(fullProject);
          }
        }

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              success: true,
              extracted: extraction.extracted,
              confidence: extraction.confidence,
              missingFields: extraction.missingFields,
              notes: extraction.notes,
              assessment: assessment
            }, null, 2)
          }]
        };
      }

      case "check_target_ambition": {
        const { sector, currentEmissions, targetEmissions, targetYear } = args as {
          sector: Sector;
          currentEmissions: number;
          targetEmissions: number;
          targetYear: number;
        };

        // Check ambition against SBTi benchmarks
        const ambitionResult = isTargetAmbitious(currentEmissions, targetEmissions, targetYear);

        // Get sector-specific benchmarks for context
        const sectorBenchmarks = getSectorBenchmarks(sector);

        // Generate detailed feedback
        const feedback: string[] = [];
        if (ambitionResult.ambitious) {
          feedback.push(`Target is AMBITIOUS: ${ambitionResult.reduction.toFixed(1)}% reduction exceeds the ${ambitionResult.required}% SBTi requirement`);
        } else {
          feedback.push(`Target is INSUFFICIENT: ${ambitionResult.reduction.toFixed(1)}% reduction is ${ambitionResult.gap.toFixed(1)}% below the ${ambitionResult.required}% SBTi requirement`);
          feedback.push(`Recommendation: Increase target reduction to at least ${ambitionResult.required}% for 1.5°C alignment`);
        }

        // Add pathway context
        if (targetYear <= 2030) {
          feedback.push(`Reference: SBTi 1.5°C pathway requires ${SBTI_BENCHMARKS.nearTerm.absoluteReduction_1_5C}% reduction by 2030`);
        } else if (targetYear <= 2050) {
          feedback.push(`Reference: SBTi Net-Zero Standard requires ${SBTI_BENCHMARKS.longTerm.absoluteReduction}% reduction by 2050`);
        }

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              isAmbitious: ambitionResult.ambitious,
              actualReduction: `${ambitionResult.reduction.toFixed(1)}%`,
              requiredReduction: `${ambitionResult.required}%`,
              gap: ambitionResult.gap > 0 ? `${ambitionResult.gap.toFixed(1)}% shortfall` : `${Math.abs(ambitionResult.gap).toFixed(1)}% exceeds requirement`,
              targetYear,
              sector,
              sectorBenchmarks: sectorBenchmarks.map(b => ({
                metric: b.metric,
                unit: b.unit,
                current2024: b.current2024,
                target2030: b.target2030,
                target2050: b.target2050,
                source: b.source
              })),
              sbtiReference: {
                nearTerm2030: `${SBTI_BENCHMARKS.nearTerm.absoluteReduction_1_5C}% reduction`,
                longTerm2050: `${SBTI_BENCHMARKS.longTerm.absoluteReduction}% reduction`,
                maxResidual: `${SBTI_BENCHMARKS.longTerm.residualEmissions}%`
              },
              feedback
            }, null, 2)
          }]
        };
      }

      case "get_sector_benchmarks": {
        const { sector } = args as { sector: Sector };
        const benchmarks = getSectorBenchmarks(sector);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              sector,
              sbtiCrossSector: {
                nearTerm: SBTI_BENCHMARKS.nearTerm,
                longTerm: SBTI_BENCHMARKS.longTerm,
                scope2Electricity: SBTI_BENCHMARKS.scope2Electricity
              },
              sectorSpecificBenchmarks: benchmarks.map(b => ({
                metric: b.metric,
                unit: b.unit,
                current2024: b.current2024,
                target2030: b.target2030,
                target2050: b.target2050,
                source: b.source,
                notes: b.notes
              })),
              allBenchmarks: SECTOR_BENCHMARKS.length,
              note: 'All targets aligned with SBTi 1.5°C pathway and IEA Net Zero by 2050'
            }, null, 2)
          }]
        };
      }

      // ============================================
      // STEP 4: LOAN DOCUMENTATION HANDLERS
      // ============================================

      case "generate_kpi_schedule": {
        const input = args as {
          projectName: string;
          borrower: string;
          sector: Sector;
          country: AfricanCountry;
          description?: string;
          currentEmissions: { scope1: number; scope2: number; scope3?: number };
          targetYear: number;
          useAI?: boolean;
        };

        let schedule;
        if (input.useAI === false) {
          // Rule-based generation (no AI)
          schedule = generateKPIScheduleRuleBased(
            input.projectName,
            input.borrower,
            input.sector,
            input.country,
            input.currentEmissions,
            input.targetYear
          );
          return {
            content: [{
              type: "text",
              text: JSON.stringify({
                success: true,
                generationMethod: 'rule-based',
                schedule
              }, null, 2)
            }]
          };
        }

        // AI-assisted generation
        const result = await generateKPISchedule(
          input.projectName,
          input.borrower,
          input.sector,
          input.country,
          input.description || '',
          input.currentEmissions,
          input.targetYear
        );

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              success: result.success,
              generationMethod: 'ai-assisted',
              schedule: result.schedule,
              error: result.error
            }, null, 2)
          }]
        };
      }

      case "get_loan_clauses": {
        const { category, clauseId, fillVariables } = args as {
          category: string;
          clauseId?: string;
          fillVariables?: Record<string, string | number>;
        };

        // If specific clause requested
        if (clauseId) {
          const clause = getClauseById(clauseId);
          if (!clause) {
            return {
              content: [{
                type: "text",
                text: JSON.stringify({ error: `Clause not found: ${clauseId}` })
              }]
            };
          }

          let template = clause.template;
          if (fillVariables) {
            template = fillClauseTemplate(clause, fillVariables);
          }

          return {
            content: [{
              type: "text",
              text: JSON.stringify({
                clause: {
                  ...clause,
                  template,
                  filledVariables: fillVariables ? Object.keys(fillVariables) : []
                }
              }, null, 2)
            }]
          };
        }

        // Get clauses by category
        let clauses;
        if (category === 'all') {
          clauses = CLAUSE_TEMPLATES;
        } else {
          clauses = getClausesByCategory(category as any);
        }

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              category,
              clauseCount: clauses.length,
              clauses: clauses.map(c => ({
                id: c.id,
                name: c.name,
                component: c.component,
                category: c.category,
                variables: c.variables,
                lmaReference: c.lmaReference,
                notes: c.notes,
                template: c.template
              })),
              scheduleTemplates: SCHEDULE_TEMPLATES.map(s => ({
                id: s.id,
                name: s.name,
                description: s.description
              })),
              marginRatchetPresets: MARGIN_RATCHET_PRESETS
            }, null, 2)
          }]
        };
      }

      case "review_loan_agreement": {
        const { documentText, quickCheck } = args as {
          documentText: string;
          quickCheck?: boolean;
        };

        if (quickCheck) {
          // Quick rule-based check
          const result = quickComplianceCheck(documentText);
          return {
            content: [{
              type: "text",
              text: JSON.stringify({
                reviewType: 'quick',
                ...result,
                recommendation: result.score >= 70
                  ? 'Document appears to have key SLLP elements. Consider full AI review for detailed analysis.'
                  : `Document missing key elements: ${result.missing.join(', ')}. Address these before proceeding.`
              }, null, 2)
            }]
          };
        }

        // Full AI review
        const result = await reviewLoanAgreement(documentText);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              reviewType: 'full',
              ...result
            }, null, 2)
          }]
        };
      }

      case "get_sllp_requirements": {
        const { includeTransition } = args as { includeTransition?: boolean };

        const response: any = {
          sllpCoreComponents: Object.entries(SLLP_CORE_COMPONENTS).map(([num, comp]) => ({
            componentNumber: parseInt(num),
            name: comp.name,
            description: comp.description,
            requirements: comp.requirements
          })),
          source: 'LMA Sustainability-Linked Loan Principles (SLLP)',
          lastUpdated: 'March 2025',
          note: 'Requirements marked "shall" are mandatory per 2025 SLLP updates'
        };

        if (includeTransition !== false) {
          response.transitionLoanComponents = Object.entries(TRANSITION_LOAN_COMPONENTS).map(([num, comp]) => ({
            componentNumber: parseInt(num),
            name: comp.name,
            description: comp.description,
            requirements: comp.requirements
          }));
          response.transitionSource = 'LMA Guide to Transition Loans (October 2025)';
        }

        return {
          content: [{
            type: "text",
            text: JSON.stringify(response, null, 2)
          }]
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [{
        type: "text",
        text: JSON.stringify({ error: errorMessage })
      }]
    };
  }
});

// ============================================
// SERVER STARTUP
// ============================================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("TransitionPath Africa MCP Server is running!");
  console.error("Step 1-3 Tools: assess_project, quick_eligibility_check, match_dfis, check_greenwashing, recommend_kpis, get_country_profile, get_dfi_info, get_sector_pathway, check_sbti_alignment, list_dfis_for_country, extract_project_info, check_target_ambition, get_sector_benchmarks");
  console.error("Step 4 Tools: generate_kpi_schedule, get_loan_clauses, review_loan_agreement, get_sllp_requirements");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
