import studyPlanService from '../services/studyPlan.service.js';
import pdfService from '../services/pdf.service.js';
import logger from '../utils/logger.js';

/**
 * Controller endpoint to generate JSON-formatted study plans.
 */
export const generatePlan = async (req, res, next) => {
  logger.info('StudyPlanController: Received request to generate study plan JSON');
  try {
    // req.validatedBody is populated by validation.middleware.js
    const studyPlan = await studyPlanService.createStudyPlan(req.validatedBody);
    
    return res.status(200).json({
      success: true,
      data: studyPlan,
    });
  } catch (error) {
    logger.error('StudyPlanController: Error in JSON generation:', error);
    next(error);
  }
};

/**
 * Controller endpoint to generate study plan and return downloadable PDF buffer.
 */
export const downloadPDFPlan = async (req, res, next) => {
  logger.info('StudyPlanController: Received request to download study plan PDF');
  try {
    // 1. Generate the study plan content using AI
    const studyPlan = await studyPlanService.createStudyPlan(req.validatedBody);
    
    // 2. Compile content to a PDF buffer
    const pdfBuffer = await pdfService.generateStudyPlanPDF(studyPlan);
    
    // 3. Define safe download filename based on topic name
    const sanitizedTopic = studyPlan.topic
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const filename = `${sanitizedTopic}-study-plan.pdf`;

    // 4. Configure PDF delivery headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // 5. Send binary data
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    logger.error('StudyPlanController: Error in PDF generation/download:', error);
    next(error);
  }
};

export default {
  generatePlan,
  downloadPDFPlan,
};
