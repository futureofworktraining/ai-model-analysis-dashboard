export const analysisTypes = [
  { value: 'intelligence', label: 'Intelligence Score Ranking' },
  { value: 'benchmarkcost', label: 'Benchmark Cost (Cost Index)' },
  { value: 'combined', label: 'Cost vs Intelligence (Dual Axis)' },
  { value: 'scatter', label: 'Intelligence Score vs Total Cost (Value Map)' },
  { value: 'efficiency', label: 'Cost Efficiency Ranking (Cost per Intelligence Point)' },
  { value: 'reasoning', label: 'Reasoning Premium: Intelligence Boost vs Cost Increase' },
  { value: 'pricing', label: 'API Pricing: Input vs Output Costs' },
  { value: 'quadrant', label: 'Value Quadrant Matrix (All Models)' },
  { value: 'quadrant-best', label: 'Best Value Models (High Intelligence, Low Cost)' },
  { value: 'quadrant-premium', label: 'Premium Models (High Intelligence, High Cost)' },
  { value: 'quadrant-budget', label: 'Budget Models (Low Intelligence, Low Cost)' },
  { value: 'quadrant-avoid', label: 'Avoid Models (Low Intelligence, High Cost)' },
  { value: 'compare', label: 'Model Comparison Tool' }
];
