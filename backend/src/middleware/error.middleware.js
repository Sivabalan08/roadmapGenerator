import logger from '../utils/logger.js';

export const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled application error:', err);

  let statusCode = err.status || err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Intercept specific DeepSeek/OpenAI API errors
  const errText = String(err.message).toLowerCase();
  
  if (errText.includes('401') || errText.includes('unauthorized') || errText.includes('api_key') || errText.includes('api key')) {
    statusCode = 401;
    message = 'DeepSeek API Key is invalid or unauthorized. Please verify your DEEPSEEK_API_KEY setting in the backend .env configuration file.';
  } else if (errText.includes('429') || errText.includes('rate_limit') || errText.includes('rate limit')) {
    statusCode = 429;
    message = 'DeepSeek API rate limit exceeded. Please wait a moment before trying again.';
  } else if (errText.includes('402') || errText.includes('insufficient_balance') || errText.includes('insufficient balance') || errText.includes('payment_required')) {
    statusCode = 402;
    message = 'DeepSeek API billing balance is depleted or payment is required. Please check your DeepSeek developer account.';
  } else if (errText.includes('fetch failed') || errText.includes('enotfound') || errText.includes('econnrefused')) {
    statusCode = 502;
    message = 'Failed to connect to the DeepSeek server. Please check your network connection.';
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { 
      details: err.message,
      stack: err.stack 
    }),
  });
};
