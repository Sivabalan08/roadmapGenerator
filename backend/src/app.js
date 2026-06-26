import express from 'express';
import cors from 'cors';
import studyPlanRoutes from './routes/studyPlan.routes.js';
import { errorHandler } from './middleware/error.middleware.js';
import logger from './utils/logger.js';

const app = express();

// Standard Request Middlewares
app.use(cors());
app.use(express.json());

// Incoming request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// Server status endpoint
app.get('/health', (req, res) => {
  return res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
  });
});

// Mounting resources routes
app.use('/api/study-plans', studyPlanRoutes);

// Fallback 404 handler
app.use((req, res, next) => {
  const error = new Error(`Resource not found: ${req.originalUrl}`);
  error.status = 404;
  next(error);
});

// Global central error handler middleware
app.use(errorHandler);

export default app;
