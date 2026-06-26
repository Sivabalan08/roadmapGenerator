import { generateStudyPlan as invokeAIChain } from '../ai/studyPlan.chain.js';
import logger from '../utils/logger.js';

/**
 * Business service to handle study plan generation requests.
 * @param {object} inputs 
 * @returns {Promise<object>} Generated study plan
 */
export const createStudyPlan = async (inputs) => {
  logger.info(`StudyPlanService: Starting plan generation for topic: "${inputs.topicName}"`);
  
  // This is a direct delegate to the AI layer to preserve separation of concerns
  const studyPlan = await invokeAIChain(inputs);
  
  return studyPlan;
};

export default {
  createStudyPlan,
};
