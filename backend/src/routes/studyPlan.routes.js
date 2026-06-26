import { Router } from 'express';
import { generatePlan, downloadPDFPlan } from '../controllers/studyPlan.controller.js';
import { validateStudyPlanInput } from '../middleware/validation.middleware.js';

const router = Router();

// Route to get study plan as JSON structure
router.post('/generate', validateStudyPlanInput, generatePlan);

// Route to get study plan as downloadable PDF attachment
router.post('/download-pdf', validateStudyPlanInput, downloadPDFPlan);

export default router;
