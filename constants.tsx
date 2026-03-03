
import { EnergyType, Building, EnergyRecord, Equipment } from './types';

export const MONTH_ORDER = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const generateMockRecords = (baseUsage: number, baseCost: number, type: EnergyType): EnergyRecord[] => {
  return MONTH_ORDER.map((m, i) => ({
    id: Math.random().toString(36).substr(2, 9),
    month: m,
    usage: baseUsage + Math.random() * 100,
    hdd: Math.max(0, 500 - (i * 40)),
    cdd: Math.max(0, (i - 5) * 60),
    cost: baseCost + Math.random() * 20,
    type: type
  }));
};

const MOCK_EQUIPMENT: Equipment[] = [
  {
    id: 'eq-1',
    name: 'York YMC2 Chiller',
    category: 'HVAC',
    installDate: '2015-06-12',
    expectedLifeYears: 15,
    lastMaintenance: '2023-11-01',
    isDeferred: false,
    powerRatingKw: 450,
    efficiencyRating: 92
  },
  {
    id: 'eq-2',
    name: 'Carrier RTU - West Roof',
    category: 'HVAC',
    installDate: '2008-03-20',
    expectedLifeYears: 18,
    lastMaintenance: '2021-05-15',
    isDeferred: true,
    powerRatingKw: 120,
    efficiencyRating: 68
  }
];

export const INITIAL_BUILDINGS: Building[] = [
  {
    id: 'bld-1',
    name: 'Northstar Center',
    address: '123 Tech Plaza, San Francisco, CA',
    weatherLocation: 'San Francisco, CA',
    sqft: 45000,
    equipment: [...MOCK_EQUIPMENT],
    meters: [
      {
        id: 'mtr-elec-01',
        name: 'Main Electric Service',
        type: EnergyType.ELECTRICITY,
        source: 'Manual',
        records: generateMockRecords(800, 120, EnergyType.ELECTRICITY)
      },
      {
        id: 'mtr-gas-01',
        name: 'Heating Plant Gas',
        type: EnergyType.NATURAL_GAS,
        source: 'Manual',
        records: generateMockRecords(12, 150, EnergyType.NATURAL_GAS)
      }
    ],
    iotConnections: []
  },
  {
    id: 'bld-2',
    name: 'East Hub Logistics',
    address: '500 Commerce Blvd, New York, NY',
    weatherLocation: 'Manhattan, NY',
    sqft: 120000,
    equipment: [],
    meters: [
      {
        id: 'mtr-elec-02',
        name: 'Floor 1-3 Lighting',
        type: EnergyType.ELECTRICITY,
        source: 'Manual',
        records: generateMockRecords(1500, 250, EnergyType.ELECTRICITY)
      },
      {
        id: 'mtr-oil-01',
        name: 'Emergency Gen Oil',
        type: EnergyType.OIL,
        source: 'Manual',
        records: generateMockRecords(90, 400, EnergyType.OIL)
      }
    ],
    iotConnections: []
  }
];

export const UNIT_MAP = {
  [EnergyType.ELECTRICITY]: 'kWh',
  [EnergyType.NATURAL_GAS]: 'MMBtu',
  [EnergyType.OIL]: 'Gallons',
};

export const DEFAULT_UNIT_COSTS = {
  [EnergyType.ELECTRICITY]: 0.15,
  [EnergyType.NATURAL_GAS]: 12.50,
  [EnergyType.OIL]: 3.75,
};

export const COLOR_MAP = {
  [EnergyType.ELECTRICITY]: '#2563eb', // Blue 600
  [EnergyType.NATURAL_GAS]: '#059669', // Emerald 600
  [EnergyType.OIL]: '#0d9488', // Teal 600
  [EnergyType.PORTFOLIO]: '#0f172a', // Slate 900
};
