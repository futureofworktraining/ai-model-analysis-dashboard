export interface AIModel {
  id: number;
  name: string;
  vendor: string;
  reasoning: boolean;
  score: number;
  cost: number;
  cpp: number;
  input: number;
  output: number;
}

export type Vendor = string;

export interface ChartSettings {
  id: string;
  type: string;
  customTitle: string;
  orientation: 'horizontal' | 'vertical';
  selectedModels: number[];
  quadrantScoreThreshold?: number | null;
  quadrantCostThreshold?: number | null;
  compareModelA?: number | null;
  compareModelB?: number | null;
  compareMetrics?: string[];
  dotSize?: number;
  showThresholds?: boolean;
  customHeight?: number;
  colSpan?: number;
  rowSpan?: number;
  gridX?: number;
  gridY?: number;
  comments?: string[];
}

export interface DashboardPreset {
  id: string;
  name: string;
  charts: ChartSettings[];
  createdAt: number;
}

export interface ReasoningPair {
  name: string;
  base: number;
  reasoning: number;
  baseCost: number;
  reasoningCost: number;
  vendor: string;
}
