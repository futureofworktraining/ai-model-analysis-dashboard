import { AIModel, ReasoningPair } from '../types';

export const getReasoningPairs = (models: AIModel[]): ReasoningPair[] => {
  const pairs: ReasoningPair[] = [];
  const baseModels = models.filter(m => !m.reasoning);
  
  baseModels.forEach(base => {
    const reasoningVersion = models.find(m => 
      m.reasoning && 
      (m.name.includes(base.name) || base.name.includes(m.name.replace(' (R)', '')))
    );
    if (reasoningVersion) {
      pairs.push({
        name: base.name,
        base: base.score,
        reasoning: reasoningVersion.score,
        baseCost: base.cost,
        reasoningCost: reasoningVersion.cost,
        vendor: base.vendor
      });
    }
  });

  return pairs;
};
