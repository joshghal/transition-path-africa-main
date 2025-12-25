# TransitionPath Africa - Build Plan

## Project Overview

**Product:** TransitionPath Africa
**Goal:** Make African transition projects bankable by validating transition credentials, navigating DFI structures, and generating compliant documentation
**Target:** LMA Edge Hackathon submission

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         TransitionPath Africa                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Screen 1   │  │   Screen 2   │  │   Screen 3   │  │   Screen 4   │    │
│  │   Project    │──▶│  Transition  │──▶│  Financing   │──▶│  On-Chain    │    │
│  │  Assessment  │  │  Eligibility │  │   Pathway    │  │  Registry    │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘    │
│         │                 │                 │                 │             │
│         ▼                 ▼                 ▼                 ▼             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    AI Engine (Claude + RAG)                          │   │
│  │  - Transition Validator      - Greenwashing Detector                 │   │
│  │  - KPI Recommender           - Document Generator                    │   │
│  │  - DFI Matcher               - Compliance Gap Analyzer               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│         │                 │                 │                 │             │
│         ▼                 ▼                 ▼                 ▼             │
│  ┌──────────────────────────────────┐  ┌───────────────────────────────┐   │
│  │         Knowledge Base           │  │      Blockchain Layer         │   │
│  │  - 79 LMA African Market Docs    │  │  - TransitionProject Registry │   │
│  │  - LMA Transition Loan Guide     │  │  - KPIMilestone Tracking      │   │
│  │  - SBTi Net-Zero Standard V2     │  │  - CarbonCredit Tokens        │   │
│  │  - Paris Agreement (Art 2,4,9)   │  │  - DFI Coordination Pool      │   │
│  │  - DFI Eligibility Matrix        │  │  - Verification SBTs          │   │
│  │  - Country NDCs + Requirements   │  │                               │   │
│  │  - Sector Pathways               │  │  Network: Celo/Polygon/Base   │   │
│  └──────────────────────────────────┘  └───────────────────────────────┘   │
│         │                                          │                        │
│         ▼                                          ▼                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                        Vector Database (RAG)                          │  │
│  │  Embeddings: LMA docs + standards + country guides + sector pathways  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Foundation & Data Layer

### Checkpoint 1.1: Project Setup
- [ ] Initialize project structure
- [ ] Set up TypeScript/Node.js backend
- [ ] Configure build tools
- [ ] Set up environment variables

### Checkpoint 1.2: Knowledge Base - LMA Framework
- [ ] Create LMA Transition Loan Guide data structure
- [ ] Encode 5 Core Components as validation rules:
  1. Entity-level transition strategy
  2. Use of proceeds criteria
  3. Project evaluation & selection
  4. Management of proceeds
  5. Reporting requirements
- [ ] Define scoring weights for each component

### Checkpoint 1.3: Knowledge Base - LMA African Market Documents (79 docs)
- [ ] Catalog and ingest 79 LMA African market documents:

  **Document Categories:**
  | Category | Examples | Use Case |
  |----------|----------|----------|
  | Facility Agreements | Investment grade, leveraged | Template generation |
  | Country-Specific Guides | Kenya, Nigeria, Tanzania, SA | Local law overlay |
  | DFI Role Documentation | IFC, AfDB participation | Blended structure |
  | Renewable Energy/IPP | PPA templates, project finance | Sector-specific |
  | South African Law | SA law governed templates | Regional standard |
  | OHADA Framework | Francophone Africa | Regional compliance |
  | Secondary Trading | Transfer docs | Syndication |
  | Real Estate Finance | Property-backed | Asset class |

  **Key Documents to Prioritize:**
  - [ ] South African law facility agreement templates
  - [ ] DFI participation agreement templates
  - [ ] Renewable energy/IPP project finance guides
  - [ ] Country guides: Kenya, Nigeria, Tanzania, Ghana, Egypt, Morocco
  - [ ] Currency/FX provisions for African markets
  - [ ] Sovereign immunity clauses
  - [ ] Exchange control provisions

- [ ] Create document vector embeddings for semantic search
- [ ] Build clause extraction pipeline
- [ ] Map documents to country + sector combinations

### Checkpoint 1.4: Knowledge Base - African Markets
- [ ] Create country profiles database:
  - Kenya
  - Nigeria
  - South Africa
  - Tanzania
  - Ghana
  - Egypt
  - Morocco
- [ ] Country-specific data per profile:
  - Regulatory framework
  - Currency/FX considerations
  - Local law requirements
  - PPA/utility landscape
  - Political risk rating

### Checkpoint 1.5: Knowledge Base - DFI Matrix
- [ ] Create DFI eligibility database (VERIFIED DATA - see docs/verified-standards-reference.md):
  | DFI | Sectors | Size Range | Countries | Key Requirements |
  |-----|---------|------------|-----------|------------------|
  | IFC | All | No fixed min, max 25% of project | 45 African countries | IFC Performance Standards |
  | AfDB | All | $3M-$10M+ (33% max participation) | 54 African members | Located in RMC, majority private-owned |
  | FMO | Energy, FI, Agri/Food/Water | No fixed min stated | All OECD-DAC developing | Dutch govt 51% owned |
  | DEG | All | €0.5M-€25M (ImpactConnect: €0.5M-€10M) | All OECD-DAC developing | IFC PS, ILO standards, 25%+ equity |
  | BII | Manufacturing, Agri, Infra, FI, Health, Education | $10M-$250M | Sub-Saharan Africa priority | 30% climate commitment |
  | Proparco | All (priority: Agri, Banks, Infra, Industry) | No fixed min stated | Priority: SSA + Mediterranean | AFD subsidiary |
  | DFC | All (Power Africa focus) | $50M+ for large, up to $1B | 100+ countries | US private sector connection |

### Checkpoint 1.6: Knowledge Base - SBTi Net-Zero Standard V2
- [ ] Encode SBTi V2 requirements (see docs/verified-standards-reference.md):
  - **Scope 1**: Linear pathway OR low-carbon share OR asset decarbonization plans
  - **Scope 2**: Separate targets required (location-based + procurement-based)
  - **Scope 2 deadline**: Low-carbon electricity by 2040
  - **Scope 3 threshold**: Include categories >5% of Scope 3
  - **Scope 3 methods**: Intensity targets, activity alignment, counterparty alignment
  - **Supplier engagement**: Emission-intensive Tier 1 by 2030, all Tier 1 by 2050
- [ ] Map company categories (A vs B) to target requirements

### Checkpoint 1.7: Knowledge Base - Paris Agreement Integration
- [ ] Encode Paris Agreement requirements:
  - **Article 2.1(c)**: Finance flow consistency with low-GHG pathways
  - **Article 4**: NDC alignment and progression requirements
  - **Article 6**: Carbon market mechanisms (ITMOs)
  - **Article 9**: Climate finance obligations (developed→developing)
  - **Article 13**: Transparency framework (MRV requirements)
- [ ] Map country NDCs to sector-specific targets
- [ ] Create NDC-alignment scoring

### Checkpoint 1.8: Knowledge Base - Sector Pathways
- [ ] Create sector-specific transition pathways:
  - **Energy**: Coal→Gas→Renewables trajectory
  - **Mining**: Emissions intensity reduction paths
  - **Agriculture**: Land use + methane reduction
  - **Transport**: Fleet electrification paths
  - **Manufacturing**: Process decarbonization
- [ ] Map each sector to SBTi benchmarks and Paris 1.5°C pathway

---

## Phase 2: Core Engine Development

### Checkpoint 2.1: Transition Validator Engine
- [ ] Create validation function against 5 LMA components
- [ ] Implement scoring algorithm:
  ```
  Score = Σ (component_score × weight)

  Components:
  - Strategy alignment (0-25 points)
  - Use of proceeds clarity (0-25 points)
  - Project selection rigor (0-20 points)
  - Proceeds management (0-15 points)
  - Reporting commitment (0-15 points)

  Result:
  - 80-100: Fully transition-eligible
  - 60-79: Partially eligible (improvements needed)
  - <60: Not eligible
  ```
- [ ] Define eligibility thresholds
- [ ] Create detailed feedback generator

### Checkpoint 2.2: KPI Recommender Engine
- [ ] Create sector-specific KPI templates:

  **Energy/Power:**
  - gCO2/kWh (carbon intensity)
  - MW renewable capacity added
  - % grid decarbonization
  - Fossil fuel phase-out timeline

  **Mining:**
  - tCO2e/tonne product
  - % renewable energy in operations
  - Water intensity reduction
  - Tailings emissions reduction

  **Agriculture:**
  - tCO2e/hectare
  - % sustainable land use
  - Methane reduction %
  - Deforestation-free commitment

  **Transport:**
  - gCO2/km fleet average
  - % EV/low-carbon fleet
  - Fuel efficiency improvement

- [ ] Implement KPI selection logic based on:
  - Sector
  - Project type
  - Current emissions baseline
  - Available data
- [ ] Add SPT calibration guidance (ambition level)

### Checkpoint 2.3: Greenwashing Detector
- [ ] Define red flag patterns:
  - Vague commitments without timelines
  - Missing Scope 3 for material sectors
  - KPIs below BAU trajectory
  - No third-party verification plan
  - Offset-heavy strategies
  - Technology lock-in risks
  - Missing baseline data
- [ ] Create risk scoring (Low/Medium/High)
- [ ] Generate specific improvement recommendations

### Checkpoint 2.4: DFI Matcher Engine
- [ ] Implement matching algorithm:
  ```
  Input: {country, sector, project_type, size_usd, structure_preference}

  Filter:
  - DFIs active in country
  - DFIs funding sector
  - Size within DFI range

  Rank by:
  - Strategic fit
  - Processing speed
  - Cost of capital
  - Additional value-add

  Output: Top 3-5 DFIs with rationale
  ```
- [ ] Add blended structure recommendations:
  - Senior debt (commercial banks)
  - Subordinated debt (DFIs)
  - Mezzanine (DFIs + impact investors)
  - Equity (project sponsors + DFIs)
- [ ] Generate typical structure diagrams

### Checkpoint 2.5: Documentation Checklist Generator
- [ ] Create master checklist template
- [ ] Customize by:
  - Project type
  - DFI requirements
  - Country requirements
  - Transition loan requirements
- [ ] Output categories:
  - Corporate documents
  - Project documents
  - Financial documents
  - E&S documents
  - Transition-specific documents

---

## Phase 3: API & Integration Layer

### Checkpoint 3.1: MCP Server Setup
- [ ] Create MCP server structure
- [ ] Define tool interfaces:
  ```typescript
  // Tool 1: Assess Project
  assessProject(input: ProjectInput): AssessmentResult

  // Tool 2: Get Transition Score
  getTransitionScore(project: Project): TransitionScore

  // Tool 3: Recommend KPIs
  recommendKPIs(sector: string, baseline: EmissionsData): KPIRecommendation[]

  // Tool 4: Match DFIs
  matchDFIs(criteria: ProjectCriteria): DFIMatch[]

  // Tool 5: Generate Checklist
  generateChecklist(project: Project, dfis: DFI[]): DocumentChecklist

  // Tool 6: Full Analysis
  analyzeProject(input: FullProjectInput): ComprehensiveReport
  ```

### Checkpoint 3.2: AI Integration Layer (Claude + RAG)
- [ ] Create system prompts for each analysis type
- [ ] Implement context injection (LMA framework, sector data)
- [ ] Build response parsing and structuring
- [ ] Add conversation memory for multi-turn analysis

**AI-Powered Features:**
| Feature | AI Role | Model |
|---------|---------|-------|
| Document Analysis | Parse 79 LMA docs, extract clauses | Claude + Embeddings |
| Project Description Analysis | NLU to extract structured data | Claude |
| KPI Recommendation | Context-aware suggestions based on sector/baseline | Claude |
| Greenwashing Detection | Pattern recognition, red flag identification | Claude |
| Transition Narrative | Generate credible transition story | Claude |
| Compliance Gap Analysis | Compare project vs. framework requirements | Claude |
| Document Generation | Draft facility agreements from templates | Claude |

**RAG Architecture:**
```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  79 LMA Docs    │────▶│  Vector Store    │────▶│  Retrieval      │
│  + Standards    │     │  (Embeddings)    │     │  (Semantic)     │
└─────────────────┘     └──────────────────┘     └────────┬────────┘
                                                          │
┌─────────────────┐     ┌──────────────────┐              ▼
│  User Query     │────▶│  Claude          │◀─────── Context
│  (Project Data) │     │  (Analysis)      │
└─────────────────┘     └──────────────────┘
```

- [ ] Set up vector database (Pinecone/Chroma/Weaviate)
- [ ] Create embedding pipeline for LMA documents
- [ ] Build semantic search for clause retrieval
- [ ] Implement RAG chain for document-grounded responses

### Checkpoint 3.3: Output Formatting
- [ ] Design report templates:
  - Executive summary
  - Detailed assessment
  - KPI framework
  - Financing pathway
  - Next steps
- [ ] Create JSON output schemas
- [ ] Add markdown/PDF export capability

### Checkpoint 3.4: Blockchain Integration Layer (Verification & Trust)
**Why Blockchain for Transition Finance:**
- Immutable audit trail for transition claims
- Transparent KPI milestone verification
- Carbon credit tracking and trading
- Smart contracts for performance-linked financing
- Cross-border DFI coordination without central authority

**Blockchain Architecture:**
```
┌─────────────────────────────────────────────────────────────────┐
│                    TransitionPath Blockchain Layer              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Project    │  │     KPI      │  │   Carbon     │          │
│  │  Registry    │  │  Milestones  │  │   Credits    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│         │                 │                 │                   │
│         ▼                 ▼                 ▼                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Smart Contract Layer                        │   │
│  │  - TransitionProjectNFT (project identity)               │   │
│  │  - KPIMilestone (SPT verification)                       │   │
│  │  - CarbonCredit (tokenized credits)                      │   │
│  │  - DFICoordination (multi-party financing)               │   │
│  └─────────────────────────────────────────────────────────┘   │
│         │                 │                 │                   │
│         ▼                 ▼                 ▼                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Base Layer (L2 Recommended)                 │   │
│  │  Options: Polygon, Base, Arbitrum, Celo (Africa focus)   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Smart Contracts to Implement:**

| Contract | Purpose | Key Functions |
|----------|---------|---------------|
| `TransitionProject.sol` | Project identity & metadata | `registerProject()`, `updateStatus()`, `getAssessment()` |
| `KPIMilestone.sol` | Track SPT achievement | `setTargets()`, `reportProgress()`, `verifyMilestone()` |
| `TransitionLoanSBT.sol` | Soul-bound token for verified projects | `mintVerification()`, `revokeIfFailed()` |
| `CarbonRegistry.sol` | Carbon credit issuance | `issueCredits()`, `retire()`, `transfer()` |
| `DFIPool.sol` | Multi-DFI coordination | `commitFunds()`, `releaseOnMilestone()`, `clawback()` |

**Implementation Steps:**
- [ ] Choose blockchain network (Celo recommended for Africa focus, low fees)
- [ ] Design smart contract architecture
- [ ] Implement TransitionProject registry contract
- [ ] Implement KPIMilestone tracking contract
- [ ] Create oracle integration for off-chain KPI data
- [ ] Build verification mechanism (multi-sig or oracle-based)
- [ ] Integrate with frontend for on-chain project registration

**Oracle Integration (for real-world data):**
```
Off-Chain Data Sources          Oracle Layer              On-Chain
┌─────────────────┐        ┌─────────────────┐       ┌─────────────────┐
│ Emissions Data  │───────▶│   Chainlink     │──────▶│ KPIMilestone    │
│ (IoT sensors)   │        │   or Custom     │       │ Contract        │
├─────────────────┤        │   Oracle        │       └─────────────────┘
│ Third-party     │───────▶│                 │
│ Verifiers       │        └─────────────────┘
├─────────────────┤
│ DFI Approvals   │
└─────────────────┘
```

**Tokenomics (Optional - for incentivization):**
- Transition Credits: Issued on verified milestone achievement
- Staking: DFIs/verifiers stake for skin-in-the-game
- Governance: Token holders vote on framework updates

---

## Phase 4: User Interface (Optional for MVP)

### Checkpoint 4.1: Screen 1 - Project Assessment
- [ ] Input form:
  - Country dropdown (7 countries)
  - Sector dropdown (5 sectors)
  - Project type (sector-specific)
  - Project size (USD)
  - Project description (text)
  - Current emissions baseline
  - Target emissions
  - Timeline

### Checkpoint 4.2: Screen 2 - Transition Eligibility
- [ ] Display:
  - Overall eligibility score (gauge)
  - Component-by-component breakdown
  - Strengths identified
  - Gaps/improvements needed
  - Greenwashing risk assessment
  - Recommended KPIs (3-5)
  - SPT calibration guidance

### Checkpoint 4.3: Screen 3 - Financing Pathway
- [ ] Display:
  - Matched DFIs (ranked list)
  - Recommended blended structure (diagram)
  - Documentation checklist
  - Country-specific requirements
  - Estimated timeline
  - Next steps action items

---

## Phase 5: Testing & Validation

### Checkpoint 5.1: Test Cases
- [ ] Create test projects:
  1. Nigerian solar IPP (100MW, $150M)
  2. Kenyan geothermal expansion ($80M)
  3. South African coal-to-gas transition ($200M)
  4. Tanzanian mini-grid portfolio ($25M)
  5. Ghanaian sustainable agriculture ($15M)
- [ ] Validate outputs against:
  - LMA framework compliance
  - Realistic DFI matches
  - Appropriate KPIs
  - Accurate country requirements

### Checkpoint 5.2: Edge Cases
- [ ] Test greenwashing detection:
  - Obvious greenwash project
  - Borderline project
  - Genuinely transitional project
- [ ] Test size boundaries (too small/too large)
- [ ] Test unsupported countries/sectors

### Checkpoint 5.3: Quality Assurance
- [ ] Review all output text for accuracy
- [ ] Validate DFI information currency
- [ ] Check country requirement accuracy
- [ ] Ensure KPIs are science-based

---

## Phase 6: Documentation & Demo

### Checkpoint 6.1: Technical Documentation
- [ ] API documentation
- [ ] MCP tool specifications
- [ ] Data schema documentation
- [ ] Deployment guide

### Checkpoint 6.2: Demo Preparation
- [ ] Create demo script
- [ ] Prepare sample projects
- [ ] Record demo video (optional)
- [ ] Prepare pitch deck slides

### Checkpoint 6.3: Submission Materials
- [ ] Project README
- [ ] Impact statement
- [ ] Technical architecture diagram
- [ ] Screenshots/demo GIF

---

## Data Structures

### Project Input Schema
```typescript
interface ProjectInput {
  // Basic Info
  projectName: string;
  country: AfricanCountry;
  sector: Sector;
  projectType: string;

  // Financials
  totalCost: number; // USD
  debtAmount: number;
  equityAmount: number;

  // Transition Info
  currentEmissions: {
    scope1: number; // tCO2e/year
    scope2: number;
    scope3?: number;
  };
  targetEmissions: {
    scope1: number;
    scope2: number;
    scope3?: number;
  };
  targetYear: number;

  // Strategy
  transitionStrategy: string;
  hasPublishedPlan: boolean;
  thirdPartyVerification: boolean;

  // Project Details
  description: string;
  technology: string;
  timeline: {
    constructionStart: string;
    operationsStart: string;
    projectLife: number; // years
  };
}
```

### Assessment Output Schema
```typescript
interface AssessmentResult {
  // Overall
  eligibilityStatus: 'eligible' | 'partial' | 'ineligible';
  overallScore: number; // 0-100

  // Component Scores
  components: {
    strategyAlignment: ComponentScore;
    useOfProceeds: ComponentScore;
    projectSelection: ComponentScore;
    proceedsManagement: ComponentScore;
    reporting: ComponentScore;
  };

  // KPIs
  recommendedKPIs: KPIRecommendation[];

  // Risks
  greenwashingRisk: RiskLevel;
  redFlags: string[];

  // Improvements
  requiredImprovements: string[];
  suggestedEnhancements: string[];

  // DFI Matching
  eligibleDFIs: DFIMatch[];
  recommendedStructure: BlendedStructure;

  // Documentation
  requiredDocuments: DocumentChecklist;

  // Next Steps
  nextSteps: ActionItem[];
}
```

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Validation accuracy | >90% alignment with LMA Guide |
| DFI matching accuracy | >85% realistic matches |
| KPI relevance | 100% science-based |
| Processing time | <30 seconds per analysis |
| Demo completeness | All 3 screens functional |

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| DFI data outdated | Use conservative estimates, note data currency |
| Country requirements change | Build update mechanism, timestamp data |
| Over-promising eligibility | Conservative scoring, clear disclaimers |
| Greenwashing false positives | Human review recommendation |

---

## Timeline (Hackathon)

| Phase | Deliverables |
|-------|--------------|
| Phase 1 | Knowledge base + data structures |
| Phase 2 | Core engines (validator, KPI, DFI matcher) |
| Phase 3 | MCP server + Claude integration |
| Phase 4 | Basic UI (if time permits) |
| Phase 5 | Testing with sample projects |
| Phase 6 | Demo + submission materials |

---

## Files to Create

```
clauseaware-mcp/
├── src/
│   ├── index.ts                    # MCP server entry
│   │
│   ├── tools/                      # MCP Tools
│   │   ├── assessProject.ts        # Project assessment tool
│   │   ├── transitionScore.ts      # Transition scoring
│   │   ├── kpiRecommender.ts       # KPI recommendations
│   │   ├── dfiMatcher.ts           # DFI matching
│   │   ├── checklistGenerator.ts   # Documentation checklist
│   │   └── registerOnChain.ts      # Blockchain registration
│   │
│   ├── engines/                    # Core Logic Engines
│   │   ├── validator.ts            # LMA validation engine
│   │   ├── scorer.ts               # Scoring algorithms
│   │   ├── greenwashDetector.ts    # Greenwashing detection
│   │   └── structureAdvisor.ts     # Blended structure advice
│   │
│   ├── ai/                         # AI Integration
│   │   ├── claude.ts               # Claude API client
│   │   ├── prompts/                # System prompts
│   │   │   ├── transitionAnalysis.ts
│   │   │   ├── kpiRecommendation.ts
│   │   │   ├── greenwashDetection.ts
│   │   │   └── documentGeneration.ts
│   │   ├── rag/                    # RAG Pipeline
│   │   │   ├── embeddings.ts       # Embedding generation
│   │   │   ├── vectorStore.ts      # Vector DB client
│   │   │   └── retrieval.ts        # Semantic search
│   │   └── chains/                 # LangChain-style chains
│   │       ├── analysisChain.ts
│   │       └── documentChain.ts
│   │
│   ├── blockchain/                 # Blockchain Integration
│   │   ├── config.ts               # Network config (Celo/Polygon)
│   │   ├── contracts/              # Smart contract ABIs
│   │   │   ├── TransitionProject.json
│   │   │   ├── KPIMilestone.json
│   │   │   ├── CarbonRegistry.json
│   │   │   └── DFIPool.json
│   │   ├── services/
│   │   │   ├── projectRegistry.ts  # Register projects on-chain
│   │   │   ├── milestoneTracker.ts # Track KPI milestones
│   │   │   └── verification.ts     # Verification logic
│   │   └── oracle/
│   │       └── kpiOracle.ts        # Off-chain data oracle
│   │
│   ├── data/                       # Static Data
│   │   ├── countries.ts            # African country profiles
│   │   ├── dfis.ts                 # DFI database (verified)
│   │   ├── sectors.ts              # Sector pathways
│   │   ├── kpis.ts                 # KPI templates
│   │   ├── lmaFramework.ts         # LMA 5 components
│   │   ├── sbtiStandard.ts         # SBTi V2 requirements
│   │   └── parisAgreement.ts       # Paris Agreement articles
│   │
│   └── types/
│       ├── index.ts                # Core interfaces
│       ├── blockchain.ts           # Blockchain types
│       └── ai.ts                   # AI/RAG types
│
├── contracts/                      # Solidity Smart Contracts
│   ├── TransitionProject.sol       # Project registry NFT
│   ├── KPIMilestone.sol            # SPT milestone tracking
│   ├── TransitionLoanSBT.sol       # Soul-bound verification
│   ├── CarbonRegistry.sol          # Carbon credit tokens
│   ├── DFIPool.sol                 # Multi-DFI coordination
│   └── test/                       # Contract tests
│       └── TransitionProject.test.ts
│
├── embeddings/                     # Vector embeddings (generated)
│   └── .gitkeep
│
├── docs/
│   ├── transitionpath-africa-plan.md
│   └── verified-standards-reference.md
│
├── scripts/
│   ├── embed-documents.ts          # Generate LMA doc embeddings
│   └── deploy-contracts.ts         # Deploy smart contracts
│
├── package.json
├── tsconfig.json
├── hardhat.config.ts               # Hardhat for contracts
└── README.md
```

---

## Next Step

**Ready to start Phase 1: Foundation & Data Layer**

Begin with Checkpoint 1.1: Project Setup
