// TransitionPath Africa - MCP Server
// Make African transition projects bankable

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
  console.error("Tools: assess_project, quick_eligibility_check, match_dfis, check_greenwashing, recommend_kpis, get_country_profile, get_dfi_info, get_sector_pathway, check_sbti_alignment, list_dfis_for_country");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
