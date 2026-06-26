import { ChatOpenAI } from '@langchain/openai';
import env from '../config/env.js';

export const model = new ChatOpenAI({
  apiKey: env.DEEPSEEK_API_KEY,
  configuration: {
    baseURL: 'https://api.deepseek.com/v1',
  },
  modelName: 'deepseek-chat',
  temperature: 0.3, // Low temperature is ideal for structured outputs like study plans
});

export default model;
