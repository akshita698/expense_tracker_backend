import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import hpp from 'hpp';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

// Import routes
import authRouter from './routes/authRoutes.js';
import expenseRouter from './routes/expenseRoutes.js';

// Import error handlers
import AppError from './utils/appError.js';
import globalErrorHandler from './controllers/errorController.js';

// Get the current file and directory names
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express app
const app = express();

// Enable CORS
app.use(cors());
// Note: app.options('*', cors()) removed - not compatible with Express 5.x

// 1) GLOBAL MIDDLEWARES
// DISABLED - Express 5.x compatibility issues
// app.use(helmet());

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// DISABLED - Express 5.x compatibility issues
// const limiter = rateLimit({
//   max: 1000, // Increased limit for development
//   windowMs: 60 * 60 * 1000, // 1 hour
//   message: 'Too many requests from this IP, please try again in an hour!',
// });
// app.use('/api', limiter);

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// DISABLED - Express 5.x compatibility issues
// app.use(mongoSanitize());

// DISABLED - Express 5.x compatibility issues (blocks JSON body)
// app.use(xss());

// Prevent parameter pollution
app.use(
  hpp({
    whitelist: [
      'amount',
      'date',
      'category',
      'limit',
      'page',
      'sort',
    ],
  })
);

// Serving static files
app.use(express.static(path.join(__dirname, 'public')));

// Serve the plain HTML frontend during development
if (process.env.NODE_ENV !== 'production') {
  app.use(express.static(path.join(__dirname, '../frontend-temp')));
}

// Test middleware
app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

// 3) ROUTES
// Mount auth routes with both /api/auth and /api/v1/auth for compatibility
app.use('/api/auth', authRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/expenses', expenseRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  // Set static folder
  app.use(express.static(path.join(__dirname, '../frontend/build')));

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/build', 'index.html'));
  });
}

// Handle unhandled routes (Express 5.x compatible)
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global error handling middleware
app.use(globalErrorHandler);

// Export the Express app for testing
let server;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully');

    // Start the server
    const port = process.env.PORT || 5000;
    server = app.listen(process.env.PORT || port, () => {
      console.log(`✅ Server is running on port ${port}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      console.error('UNHANDLED REJECTION! 💥 Shutting down...');
      console.error(err.name, err.message);
      server.close(() => {
        process.exit(1);
      });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
      console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
      console.error(err.name, err.message);
      process.exit(1);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
};

// Only start the server if this file is run directly (not when imported for tests)
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { app, server, startServer };
// ADD THIS INSTEAD
export default app;


