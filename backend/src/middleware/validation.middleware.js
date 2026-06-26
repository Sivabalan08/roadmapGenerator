import { z } from 'zod';
import logger from '../utils/logger.js';

const studyPlanInputSchema = z.object({
  topicName: z.string({
    required_error: 'topicName is required',
  }).trim().min(3, 'topicName must be at least 3 characters long'),
  
  studyDuration: z.string({
    required_error: 'studyDuration is required',
  }).trim().min(2, 'studyDuration must be at least 2 characters long'),
  
  currentLevel: z.string({
    required_error: 'currentLevel is required',
  }).trim().min(2, 'currentLevel must be at least 2 characters long'),
  
  targetLevel: z.string({
    required_error: 'targetLevel is required',
  }).trim().min(2, 'targetLevel must be at least 2 characters long'),
});

export const validateStudyPlanInput = (req, res, next) => {
  logger.debug('Validating study plan input body');
  const result = studyPlanInputSchema.safeParse(req.body);
  
  if (!result.success) {
    logger.warn('Study plan input validation failed', result.error.format());
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: result.error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message,
      })),
    });
  }
  
  req.validatedBody = result.data;
  next();
};
