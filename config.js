require('dotenv').config();

const config = {
  // Server
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // MongoDB
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/expenseTracker',
  
  // JWT
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  // Rate limiting
  rateLimitWindowMs: 15 * 60 * 1000, // 15 minutes
  rateLimitMax: 100, // Limit each IP to 100 requests per windowMs
  
  // Email (for password reset)
  emailService: process.env.EMAIL_SERVICE || 'gmail',
  emailUser: process.env.EMAIL_USER,
  emailPassword: process.env.EMAIL_PASSWORD,
  
  // Frontend URL (for password reset links)
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
};

// Validate required config
if (!config.jwtSecret && config.nodeEnv === 'production') {
  console.error('FATAL ERROR: JWT_SECRET is not defined');
  process.exit(1);
}

if (!config.mongoUri) {
  console.error('FATAL ERROR: MONGODB_URI is not defined');
  process.exit(1);
}

module.exports = config;
