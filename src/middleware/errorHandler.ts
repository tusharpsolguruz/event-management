import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';

// A placeholder for a more robust email service
const sendErrorEmail = (errorDetails: string) => {
  console.log('--- Sending Critical Error Email ---');
  console.log(`An internal server error occurred. Details: ${errorDetails}`);
  // In a real application, you would integrate a service like Nodemailer or a third-party API (e.g., SendGrid)
  // import { EmailService } from '@shared/services/email.service';
  // const emailService = new EmailService();
  // emailService.sendMailToAdmin('Internal Server Error', errorDetails);
};

const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred';

  // Handle specific error types if needed in the future, e.g., for rate limiting
  // if (err.name === 'RateLimitExceededError') {
  //   statusCode = 429; // Too Many Requests
  //   message = 'Too many requests from this IP, please try again after some time.';
  // }

  // Determine if the error is operational (like our AppError) or an unknown programming error
  const isOperational = err instanceof AppError;

  // For unknown errors, set a generic message and use a 500 status code
  if (!isOperational && statusCode === 500) {
    message = 'Internal Server Error';
  }

  // Create a detailed log entry
  const logMessage = `[${new Date().toISOString()}] [${req.method}] ${req.originalUrl} | STATUS: ${statusCode} | MESSAGE: ${err.message || 'Unknown error'} | STACK: ${err.stack}`;

  // Log the error to the console
  console.error(logMessage);

  // If it's a critical, unknown error, send a notification
  if (statusCode === 500) {
    // sendErrorEmail(logMessage);
  }

  // Send the final, formatted JSON response to the client
  res.status(statusCode).json({
    status: 'fail',
    message: message,
  });
};

export default errorHandler;
