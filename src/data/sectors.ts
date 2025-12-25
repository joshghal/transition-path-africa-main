// Sector Pathways and KPIs for TransitionPath Africa
// Based on SBTi sectoral guidance and Paris-aligned pathways

import type { Sector, SectorPathway, KPI } from '../types/index.js';

// ============================================
// SECTOR PATHWAYS
// ============================================

export const SECTOR_PATHWAYS: SectorPathway[] = [
  {
    sector: 'energy',
    description: 'Power generation and distribution',
    transitionPath: 'Coal → Gas (bridge) → Renewables + Storage',
    sbtiAligned: true,
    parisAligned: true,
    typicalProjectTypes: [
      'Solar PV (utility-scale)',
      'Solar PV (distributed/rooftop)',
      'Onshore wind',
      'Offshore wind',
      'Geothermal',
      'Hydropower (run-of-river)',
      'Battery storage',
      'Grid modernization',
      'Gas-to-power (transition fuel)',
      'Coal retirement',
      'Mini-grids (off-grid)',
      'Transmission infrastructure'
    ]
  },
  {
    sector: 'mining',
    description: 'Extraction and processing of minerals and metals',
    transitionPath: 'Diesel → Electrification + Renewable Power + Process Efficiency',
    sbtiAligned: true,
    parisAligned: true,
    typicalProjectTypes: [
      'Mine electrification',
      'Renewable power for operations',
      'Electric haul trucks',
      'Process efficiency improvements',
      'Tailings management',
      'Water recycling systems',
      'Methane capture (coal mines)',
      'Critical minerals for energy transition'
    ]
  },
  {
    sector: 'agriculture',
    description: 'Farming, livestock, and food production',
    transitionPath: 'Sustainable intensification + Methane reduction + Deforestation-free supply chains',
    sbtiAligned: true,
    parisAligned: true,
    typicalProjectTypes: [
      'Sustainable farming practices',
      'Precision agriculture',
      'Methane reduction (livestock)',
      'Deforestation-free commodities',
      'Agroforestry',
      'Irrigation efficiency',
      'Cold chain infrastructure',
      'Organic/regenerative agriculture',
      'Biogas from agricultural waste'
    ]
  },
  {
    sector: 'transport',
    description: 'Passenger and freight transportation',
    transitionPath: 'ICE → Hybrid → Electric/Hydrogen + Modal shift',
    sbtiAligned: true,
    parisAligned: true,
    typicalProjectTypes: [
      'Electric vehicle fleets',
      'EV charging infrastructure',
      'Electric buses (BRT)',
      'Rail electrification',
      'Port electrification',
      'Green shipping fuels',
      'Logistics optimization',
      'Last-mile delivery EVs'
    ]
  },
  {
    sector: 'manufacturing',
    description: 'Industrial production and processing',
    transitionPath: 'Fossil fuel → Electrification + Green hydrogen + Circular economy',
    sbtiAligned: true,
    parisAligned: true,
    typicalProjectTypes: [
      'Industrial energy efficiency',
      'Fuel switching (gas to electric)',
      'Green hydrogen production',
      'Heat electrification',
      'Circular economy processes',
      'Carbon capture (cement, steel)',
      'Waste heat recovery',
      'Smart manufacturing'
    ]
  }
];

// ============================================
// SECTOR-SPECIFIC KPIs
// ============================================

export const SECTOR_KPIS: KPI[] = [
  // ENERGY SECTOR
  {
    id: 'energy_carbon_intensity',
    name: 'Carbon Intensity of Electricity',
    unit: 'gCO2/kWh',
    sector: 'energy',
    description: 'Grams of CO2 emitted per kilowatt-hour of electricity generated',
    isScienceBased: true,
    ambitionGuidance: 'Target <100 gCO2/kWh by 2030, near-zero by 2050 (IEA Net Zero)',
    dataRequirements: ['Generation data (MWh)', 'Fuel consumption', 'Emission factors']
  },
  {
    id: 'energy_renewable_capacity',
    name: 'Renewable Capacity Added',
    unit: 'MW',
    sector: 'energy',
    description: 'New renewable energy generation capacity installed',
    isScienceBased: true,
    ambitionGuidance: 'Align with national renewable targets and grid capacity needs',
    dataRequirements: ['Nameplate capacity', 'Technology type', 'Capacity factor']
  },
  {
    id: 'energy_grid_decarbonization',
    name: 'Grid Decarbonization Rate',
    unit: '% renewable',
    sector: 'energy',
    description: 'Percentage of grid electricity from renewable sources',
    isScienceBased: true,
    ambitionGuidance: 'Align with country NDC and IRENA 1.5°C pathway',
    dataRequirements: ['Grid mix data', 'Generation by source']
  },
  {
    id: 'energy_fossil_phaseout',
    name: 'Fossil Fuel Phase-out Timeline',
    unit: 'Year',
    sector: 'energy',
    description: 'Target year for retiring fossil fuel generation assets',
    isScienceBased: true,
    ambitionGuidance: 'Coal by 2030 (developed), 2040 (developing); Gas by 2040-2050',
    dataRequirements: ['Asset inventory', 'Retirement schedule', 'Replacement plans']
  },

  // MINING SECTOR
  {
    id: 'mining_emissions_intensity',
    name: 'Emissions Intensity',
    unit: 'tCO2e/tonne product',
    sector: 'mining',
    description: 'Tonnes of CO2e per tonne of ore/mineral produced',
    isScienceBased: true,
    ambitionGuidance: '30-50% reduction by 2030 vs baseline (ICMM guidance)',
    dataRequirements: ['Production volumes', 'Energy consumption', 'Emission factors']
  },
  {
    id: 'mining_renewable_share',
    name: 'Renewable Energy Share',
    unit: '% of energy use',
    sector: 'mining',
    description: 'Percentage of mine operations powered by renewable energy',
    isScienceBased: true,
    ambitionGuidance: '50% by 2030, 100% by 2040',
    dataRequirements: ['Energy consumption by source', 'PPA details']
  },
  {
    id: 'mining_water_intensity',
    name: 'Water Intensity',
    unit: 'm³/tonne product',
    sector: 'mining',
    description: 'Water consumption per tonne of product',
    isScienceBased: true,
    ambitionGuidance: '20-30% reduction from baseline; maximize recycling',
    dataRequirements: ['Water withdrawal', 'Water recycling rate', 'Production data']
  },
  {
    id: 'mining_fleet_electrification',
    name: 'Fleet Electrification Rate',
    unit: '% electric vehicles',
    sector: 'mining',
    description: 'Percentage of haul trucks and equipment that are electric/battery',
    isScienceBased: true,
    ambitionGuidance: '30% by 2030, 100% by 2040 (for applicable equipment)',
    dataRequirements: ['Fleet inventory', 'Electric equipment count']
  },

  // AGRICULTURE SECTOR
  {
    id: 'agri_emissions_per_hectare',
    name: 'Land-based Emissions',
    unit: 'tCO2e/hectare',
    sector: 'agriculture',
    description: 'GHG emissions per hectare of agricultural land',
    isScienceBased: true,
    ambitionGuidance: 'Reduce 30% by 2030; align with SBTi FLAG guidance',
    dataRequirements: ['Land area', 'Fertilizer use', 'Livestock numbers', 'Emission factors']
  },
  {
    id: 'agri_sustainable_land',
    name: 'Sustainable Land Use',
    unit: '% of land',
    sector: 'agriculture',
    description: 'Percentage of agricultural land under sustainable practices',
    isScienceBased: true,
    ambitionGuidance: '50% by 2030, 100% by 2040',
    dataRequirements: ['Total land area', 'Certified/verified sustainable area']
  },
  {
    id: 'agri_methane_reduction',
    name: 'Methane Reduction',
    unit: '% reduction',
    sector: 'agriculture',
    description: 'Reduction in methane emissions from livestock and rice cultivation',
    isScienceBased: true,
    ambitionGuidance: '30% reduction by 2030 (Global Methane Pledge)',
    dataRequirements: ['Baseline methane', 'Current methane', 'Intervention data']
  },
  {
    id: 'agri_deforestation_free',
    name: 'Deforestation-free Supply Chain',
    unit: '% commodities certified',
    sector: 'agriculture',
    description: 'Percentage of commodities verified as deforestation-free',
    isScienceBased: true,
    ambitionGuidance: '100% deforestation-free by 2025 (for forest-risk commodities)',
    dataRequirements: ['Supply chain traceability', 'Certification status']
  },

  // TRANSPORT SECTOR
  {
    id: 'transport_fleet_intensity',
    name: 'Fleet Carbon Intensity',
    unit: 'gCO2/km',
    sector: 'transport',
    description: 'Average CO2 emissions per kilometer for vehicle fleet',
    isScienceBased: true,
    ambitionGuidance: '<95 gCO2/km by 2030 (cars), <50% reduction (trucks)',
    dataRequirements: ['Fleet composition', 'Distance traveled', 'Fuel consumption']
  },
  {
    id: 'transport_ev_share',
    name: 'Electric/Low-Carbon Vehicle Share',
    unit: '% of fleet',
    sector: 'transport',
    description: 'Percentage of fleet that is electric, hybrid, or alternative fuel',
    isScienceBased: true,
    ambitionGuidance: '50% by 2030, 100% by 2040 (light vehicles)',
    dataRequirements: ['Fleet inventory by fuel type']
  },
  {
    id: 'transport_fuel_efficiency',
    name: 'Fuel Efficiency Improvement',
    unit: '% improvement',
    sector: 'transport',
    description: 'Improvement in fuel efficiency vs baseline',
    isScienceBased: true,
    ambitionGuidance: '30% improvement by 2030',
    dataRequirements: ['Baseline fuel efficiency', 'Current fuel efficiency']
  },

  // MANUFACTURING SECTOR
  {
    id: 'mfg_energy_intensity',
    name: 'Energy Intensity',
    unit: 'MJ/unit product',
    sector: 'manufacturing',
    description: 'Energy consumed per unit of product manufactured',
    isScienceBased: true,
    ambitionGuidance: '30% reduction by 2030',
    dataRequirements: ['Production volumes', 'Energy consumption']
  },
  {
    id: 'mfg_process_emissions',
    name: 'Process Emissions Intensity',
    unit: 'tCO2e/unit product',
    sector: 'manufacturing',
    description: 'Process-related emissions per unit of product',
    isScienceBased: true,
    ambitionGuidance: 'Sector-specific; steel: 0.4 tCO2/t by 2030',
    dataRequirements: ['Process emissions', 'Production volumes']
  },
  {
    id: 'mfg_renewable_heat',
    name: 'Renewable Heat Share',
    unit: '% of heat demand',
    sector: 'manufacturing',
    description: 'Percentage of industrial heat from renewable/electric sources',
    isScienceBased: true,
    ambitionGuidance: '25% by 2030, 50% by 2040',
    dataRequirements: ['Heat demand by source', 'Renewable heat capacity']
  },
  {
    id: 'mfg_circularity',
    name: 'Circularity Rate',
    unit: '% recycled/reused',
    sector: 'manufacturing',
    description: 'Percentage of inputs that are recycled or secondary materials',
    isScienceBased: true,
    ambitionGuidance: '30% circularity by 2030',
    dataRequirements: ['Material inputs', 'Recycled content']
  }
];

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getSectorPathway(sector: Sector): SectorPathway | undefined {
  return SECTOR_PATHWAYS.find(p => p.sector === sector);
}

export function getKPIsForSector(sector: Sector): KPI[] {
  return SECTOR_KPIS.filter(kpi => kpi.sector === sector);
}

export function getKPIById(id: string): KPI | undefined {
  return SECTOR_KPIS.find(kpi => kpi.id === id);
}

export function getProjectTypesForSector(sector: Sector): string[] {
  const pathway = getSectorPathway(sector);
  return pathway?.typicalProjectTypes || [];
}

export function isValidProjectType(sector: Sector, projectType: string): boolean {
  const types = getProjectTypesForSector(sector);
  return types.some(t =>
    t.toLowerCase().includes(projectType.toLowerCase()) ||
    projectType.toLowerCase().includes(t.toLowerCase())
  );
}

export function recommendKPIs(sector: Sector, projectDescription: string): KPI[] {
  const sectorKPIs = getKPIsForSector(sector);
  const desc = projectDescription.toLowerCase();

  // Score each KPI by relevance to project description
  const scoredKPIs = sectorKPIs.map(kpi => {
    let score = 0;
    const kpiWords = kpi.description.toLowerCase().split(' ');
    kpiWords.forEach(word => {
      if (word.length > 4 && desc.includes(word)) {
        score += 1;
      }
    });
    return { kpi, score };
  });

  // Sort by relevance and return top KPIs
  scoredKPIs.sort((a, b) => b.score - a.score);

  // Always return at least 2-3 KPIs, prefer those with higher relevance
  const minKPIs = 3;
  const selected = scoredKPIs.slice(0, Math.max(minKPIs, scoredKPIs.filter(s => s.score > 0).length));

  return selected.map(s => s.kpi);
}
