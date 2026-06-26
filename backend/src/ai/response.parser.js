import { z } from 'zod';
import logger from '../utils/logger.js';

const daySchema = z.object({
  dayNumber: z.number(),
  title: z.string(),
  tasks: z.array(z.string()),
  estimatedHours: z.number().optional().default(2),
});

const weekSchema = z.object({
  weekNumber: z.number(),
  focus: z.string(),
  days: z.array(daySchema),
});

const resourceSchema = z.object({
  category: z.string(),
  name: z.string(),
  url: z.string().optional().default('#'),
});

const studyPlanSchema = z.object({
  topic: z.string(),
  duration: z.string(),
  currentLevel: z.string(),
  targetLevel: z.string(),
  overview: z.string(),
  weeks: z.array(weekSchema),
  resources: z.array(resourceSchema),
  tips: z.array(z.string()),
});

/**
 * Sanitizes and parses LLM text response, validating it against a strict schema.
 * @param {string} rawResponseText 
 * @returns {object} validated study plan object
 */
export const parseAndValidateResponse = (rawResponseText) => {
  logger.debug('Cleaning and parsing raw LLM output text');
  
  let cleanedText = rawResponseText.trim();
  
  // Clean markdown syntax wrapping if the model ignored prompt directives
  if (cleanedText.startsWith('```')) {
    cleanedText = cleanedText.replace(/^```(json)?\s*/i, '');
    cleanedText = cleanedText.replace(/\s*```$/, '');
  }
  
  cleanedText = cleanedText.trim();

  let jsonObject;
  try {
    jsonObject = JSON.parse(cleanedText);
  } catch (error) {
    logger.error('Raw model response was not valid JSON:', rawResponseText);
    throw new Error('The AI model returned an unparseable response. Please try again.');
  }

  const validationResult = studyPlanSchema.safeParse(jsonObject);
  if (!validationResult.success) {
    logger.error('Parsed JSON failed study plan schema validation:', validationResult.error.format());
    throw new Error('The AI model response did not conform to the expected study plan structure.');
  }

  return validationResult.data;
};

export default parseAndValidateResponse;
