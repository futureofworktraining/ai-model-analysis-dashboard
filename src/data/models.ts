import { AIModel } from '../types';

export const defaultModels: AIModel[] = [
  { id: 1, name: 'Gemini 2.0 Flash', reasoning: false, score: 34, cost: 7, cpp: 0.21, input: 0.15, output: 0.60, vendor: 'Google' },
  { id: 2, name: 'Grok 4 Fast', reasoning: false, score: 39, cost: 14, cpp: 0.36, input: 0.20, output: 0.50, vendor: 'xAI' },
  { id: 3, name: 'Grok 4.1 Fast', reasoning: false, score: 38, cost: 15, cpp: 0.39, input: 0.20, output: 0.50, vendor: 'xAI' },
  { id: 4, name: 'Grok 4.1 Fast (R)', reasoning: true, score: 64, cost: 45, cpp: 0.70, input: 0.20, output: 0.50, vendor: 'xAI' },
  { id: 5, name: 'DeepSeek V3.2 (R)', reasoning: true, score: 66, cost: 54, cpp: 0.82, input: 0.30, output: 0.45, vendor: 'DeepSeek' },
  { id: 6, name: 'NVIDIA Nemotron 3 Nano (R)', reasoning: true, score: 52, cost: 43, cpp: 0.83, input: 0.06, output: 0.24, vendor: 'NVIDIA' },
  { id: 7, name: 'Gemini 3 Flash', reasoning: false, score: 55, cost: 48, cpp: 0.87, input: 0.50, output: 3.00, vendor: 'Google' },
  { id: 8, name: 'DeepSeek V3.2 Speciale (R)', reasoning: true, score: 59, cost: 75, cpp: 1.27, input: 0.30, output: 0.45, vendor: 'DeepSeek' },
  { id: 9, name: 'Gemini 2.5 Flash', reasoning: false, score: 40, cost: 65, cpp: 1.63, input: 0.30, output: 2.50, vendor: 'Google' },
  { id: 10, name: 'Kimi K2 0905', reasoning: false, score: 50, cost: 108, cpp: 2.16, input: 0.60, output: 2.50, vendor: 'Moonshot' },
  { id: 11, name: 'Claude 4.5 Haiku', reasoning: false, score: 42, cost: 105, cpp: 2.50, input: 1.00, output: 5.00, vendor: 'Anthropic' },
  { id: 12, name: 'Grok Code Fast 1 (R)', reasoning: true, score: 49, cost: 139, cpp: 2.84, input: 0.20, output: 1.50, vendor: 'xAI' },
  { id: 13, name: 'GPT-5.2', reasoning: false, score: 48, cost: 145, cpp: 3.02, input: 1.75, output: 14.00, vendor: 'OpenAI' },
  { id: 14, name: 'Gemini 2.5 Flash (R)', reasoning: true, score: 54, cost: 192, cpp: 3.56, input: 0.30, output: 2.50, vendor: 'Google' },
  { id: 15, name: 'GLM-4.6 (R)', reasoning: true, score: 56, cost: 226, cpp: 4.04, input: 0.60, output: 2.20, vendor: 'Z.AI' },
  { id: 16, name: 'Claude 4.5 Haiku (R)', reasoning: true, score: 55, cost: 262, cpp: 4.76, input: 1.00, output: 5.00, vendor: 'Anthropic' },
  { id: 17, name: 'Kimi K2 Thinking (R)', reasoning: true, score: 67, cost: 380, cpp: 5.67, input: 0.60, output: 2.50, vendor: 'Moonshot' },
  { id: 18, name: 'Gemini 3 Pro Preview (low) (R)', reasoning: true, score: 65, cost: 378, cpp: 5.82, input: 2.00, output: 12.00, vendor: 'Google' },
  { id: 19, name: 'Claude 4.5 Sonnet', reasoning: false, score: 50, cost: 323, cpp: 6.46, input: 3.00, output: 15.00, vendor: 'Anthropic' },
  { id: 20, name: 'DeepSeek R1 0528 (R)', reasoning: true, score: 52, cost: 382, cpp: 7.35, input: 1.08, output: 3.50, vendor: 'DeepSeek' },
  { id: 21, name: 'Gemini 3 Flash (R)', reasoning: true, score: 71, cost: 524, cpp: 7.38, input: 0.50, output: 3.00, vendor: 'Google' },
  { id: 22, name: 'GPT-5.1 Codex (high) (R)', reasoning: true, score: 67, cost: 697, cpp: 10.40, input: 1.25, output: 10.00, vendor: 'OpenAI' },
  { id: 23, name: 'GPT-5.1 (high) (R)', reasoning: true, score: 70, cost: 859, cpp: 12.27, input: 1.25, output: 10.00, vendor: 'OpenAI' },
  { id: 24, name: 'Claude 4.5 Sonnet (R)', reasoning: true, score: 63, cost: 817, cpp: 12.97, input: 3.00, output: 15.00, vendor: 'Anthropic' },
  { id: 25, name: 'Gemini 3 Pro Preview (high) (R)', reasoning: true, score: 73, cost: 1201, cpp: 16.45, input: 2.00, output: 12.00, vendor: 'Google' },
  { id: 26, name: 'GPT-5.2 (xhigh) (R)', reasoning: true, score: 73, cost: 1294, cpp: 17.73, input: 1.75, output: 14.00, vendor: 'OpenAI' },
  { id: 27, name: 'Gemini 2.5 Pro (R)', reasoning: true, score: 60, cost: 1068, cpp: 17.80, input: 1.25, output: 10.00, vendor: 'Google' },
  { id: 28, name: 'Claude Opus 4.5 (R)', reasoning: true, score: 70, cost: 1498, cpp: 21.40, input: 5.00, output: 25.00, vendor: 'Anthropic' },
  { id: 29, name: 'Claude Opus 4.5', reasoning: false, score: 60, cost: 530, cpp: 8.83, input: 5.00, output: 25.00, vendor: 'Anthropic' }
];

export const vendorColors: Record<string, string> = {
  'Google': '#4285F4',
  'Anthropic': '#D97706',
  'OpenAI': '#10A37F',
  'Meta': '#0668E1',
  'Mistral': '#F5D142',
  'xAI': '#7c3aed', // Using violet for xAI to differentiate and be visible
  'DeepSeek': '#0ea5e9',
  'NVIDIA': '#84cc16',
  'Moonshot': '#f97316',
  'Z.AI': '#d946ef',
  'Other': '#94a3b8'
};

export const vendorLogos: Record<string, string> = {
  'Google': 'https://www.gstatic.com/images/branding/product/2x/googleg_32dp.png',
  'Anthropic': 'https://www.anthropic.com/favicon.ico',
  'OpenAI': 'https://openai.com/favicon.ico',
  'Meta': 'https://static.xx.fbcdn.net/rsrc.php/yD/r/d4ZIVX-5C-b.ico',
  'Mistral': 'https://mistral.ai/favicon.ico',
  'xAI': 'https://x.ai/favicon.ico',
  'DeepSeek': 'https://www.deepseek.com/favicon.ico',
  'NVIDIA': 'https://www.nvidia.com/favicon.ico',
  'Moonshot': 'https://www.moonshot.cn/favicon.ico',
  'Z.AI': 'https://zhipuai.cn/favicon.ico',
  'Other': 'https://api.dicebear.com/7.x/initials/svg?seed=AI'
};

export const getVendorColor = (vendor: string): string => {
  return vendorColors[vendor] || vendorColors['Other'];
};

export const getVendorLogo = (vendor: string): string => {
  return vendorLogos[vendor] || vendorLogos['Other'];
};
