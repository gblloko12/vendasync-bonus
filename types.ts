
export enum SalesStrategy {
  EVENTS = 'events',
  HEALTH_BEAUTY = 'health_beauty',
  LEGAL_CONSULTING = 'legal_consulting',
  TRADES_CONSTRUCTION = 'trades_construction',
  RETAIL_DELIVERY = 'retail_delivery',
  DIGITAL_INFO = 'digital_info'
}

export enum ToneOfVoice {
  LUXURY = 'luxury',
  FRIENDLY = 'friendly',
  DIRECT = 'direct',
  URGENT = 'urgent'
}

export interface ScriptStage {
  stage: string;
  content: string;
  type?: 'message' | 'wait' | 'audio';
  tip?: string;
}

export interface DealFinancials {
  fullPrice: number;
  cashPrice: number;
  cost: number;
  profit: number;
  margin: number;
  installments: string;
  health: 'good' | 'warning' | 'critical';
}

export interface AppState {
  productName: string;
  price: string;
  cost: string;
  extraInfo: string;
  strategy: SalesStrategy;
  tone: ToneOfVoice;
  targetAudience: string;
  generatedScript: ScriptStage[] | null;
  isGenerating: boolean;
}
