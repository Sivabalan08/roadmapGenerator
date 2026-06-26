import { StringOutputParser } from '@langchain/core/output_parsers';
import { studyPlanPrompt } from './prompt.template.js';
import model from './deepseek.client.js';
import { parseAndValidateResponse } from './response.parser.js';
import logger from '../utils/logger.js';

// Assembly of LangChain pipeline
const baseChain = studyPlanPrompt.pipe(model).pipe(new StringOutputParser());

/**
 * Invokes the DeepSeek AI chain to compile a study plan.
 * @param {object} inputs 
 * @param {string} inputs.topicName 
 * @param {string} inputs.studyDuration 
 * @param {string} inputs.currentLevel 
 * @param {string} inputs.targetLevel 
 * @returns {Promise<object>} Parsed and validated study plan JSON object.
 */
export const generateStudyPlan = async (inputs) => {
  logger.info(`Invoking DeepSeek AI study plan chain for topic "${inputs.topicName}"`);
  
  try {
    const rawOutput = await baseChain.invoke({
      topicName: inputs.topicName,
      studyDuration: inputs.studyDuration,
      currentLevel: inputs.currentLevel,
      targetLevel: inputs.targetLevel,
    });
    
    logger.debug('DeepSeek API raw response received');
    const validatedPlan = parseAndValidateResponse(rawOutput);
    
    return validatedPlan;
  } catch (error) {
    logger.error('DeepSeek AI chain invocation failed:', error);
    throw error;
  }
};

export default generateStudyPlan;
