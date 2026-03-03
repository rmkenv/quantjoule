
export enum EnergyType {
  ELECTRICITY = 'Electricity',
  NATURAL_GAS = 'Natural Gas',
  OIL = 'Heating Oil',
  PORTFOLIO = 'Portfolio',
}

export enum ConnectionProtocol {
  BACNET = 'BACnet/IP',
  MODBUS = 'Modbus TCP',
  PULSE = 'Pulse/Digital',
  VIRTUAL = 'Virtual/Calculated'
}

export enum AssetStatus {
  HEALTHY = 'Healthy',
  EOL_WARNING = 'EOL Warning',
  MAINTENANCE_DUE = 'Maint Due',
  DEFERRED = 'Deferred'
}

export interface Equipment {
  id: string;
  name: string;
  category: 'HVAC' | 'Lighting' | 'Motors' | 'Kitchen' | 'Other';
  installDate: string;
  expectedLifeYears: number;
  lastMaintenance: string;
  isDeferred: boolean;
  powerRatingKw: number;
  efficiencyRating: number; // 0-100
}

export interface IoTConnection {
  id: string;
  name: string;
  protocol: ConnectionProtocol;
  status: 'Online' | 'Offline' | 'Syncing';
  ipAddress?: string;
  deviceId?: string;
  lastSync: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface EnergyRecord {
  id: string;
  month: string;
  startDate?: string;
  endDate?: string;
  usage: number; 
  hdd: number; 
  cdd: number; 
  cost: number;
  type: EnergyType;
  buildingId?: string;
}

export interface Meter {
  id: string;
  name: string;
  type: EnergyType;
  records: EnergyRecord[];
  source: 'Manual' | 'Automated';
  parentMeterId?: string; // For sub-metering
  iotPointId?: string; // Mapping to BACnet point
}

export interface Building {
  id: string;
  name: string;
  address: string;
  sqft: number;
  meters: Meter[];
  equipment: Equipment[];
  iotConnections: IoTConnection[];
  weatherLocation?: string; 
}

export interface ForecastData {
  month: string;
  predictedUsage: number;
  confidenceInterval: [number, number];
  reasoning: string;
}

export interface HistoricalBaseline {
  month: string;
  expectedUsage: number;
}

export interface Insights {
  summary: string;
  efficiencyScore: number;
  recommendations: string[];
  historicalBaselines?: HistoricalBaseline[];
  weatherNormalization?: {
    actualVsExpected: number; 
    savingsPotential: number; 
  };
}

export interface CurtailmentStrategy {
  id: string;
  action: string;
  impactKw: number;
  savingsDollars: number;
  difficulty: 'Low' | 'Medium' | 'High';
  category: 'HVAC' | 'Lighting' | 'Industrial' | 'Baseload';
}

export interface UnitCosts {
  [EnergyType.ELECTRICITY]: number;
  [EnergyType.NATURAL_GAS]: number;
  [EnergyType.OIL]: number;
}

export interface State {
  user: User | null;
  buildings: Building[];
  activeBuildingId: string | 'all';
  activeMeterId: string | null;
  forecasts: Record<string, ForecastData[]>;
  insights: Record<string, Insights | null>;
  isLoading: boolean;
  isWeatherSyncing: boolean;
  lastWeatherSync: string | null;
  error: string | null;
  unitCosts: UnitCosts;
  currentView: 'dashboard' | 'rates' | 'curtailment' | 'integrations' | 'equipment';
}
