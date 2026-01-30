import { body, validationResult } from 'express-validator';

// Validation middleware for user registration
export const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/[0-9]/)
    .withMessage('Password must contain a number'),
];

// Validation middleware for login
export const validateLogin = [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Validation middleware for expense
export const validateExpense = [
  body('name').trim().notEmpty().withMessage('Expense name is required'),
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a positive number'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').isISO8601().withMessage('Invalid date format'),
];

// Handle validation errors - This is the 'validate' export used in routes
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      status: 'error',
      message: 'Validation failed',
      errors: errors.array() 
    });
  }
  next();
};

// Alias for backward compatibility
export const handleValidation = validate;
