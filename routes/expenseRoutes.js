import express from 'express';
import * as expenseController from '../controllers/expenseController.js';
import * as authController from '../controllers/authController.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Protect all routes after this middleware
router.use(authController.protect);

// Validation rules
const createExpenseValidation = [
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').optional().isISO8601().withMessage('Invalid date format'),
];

const updateExpenseValidation = [
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
  body('date').optional().isISO8601().withMessage('Invalid date format'),
];

// Routes
router
  .route('/')
  .get(expenseController.getAllExpenses)
  .post(createExpenseValidation, validate, expenseController.createExpense);

router
  .route('/stats')
  .get(expenseController.getExpenseStats);

router
  .route('/monthly-stats')
  .get(expenseController.getMonthlyExpenses);

router
  .route('/:id')
  .get(expenseController.getExpense)
  .patch(updateExpenseValidation, validate, expenseController.updateExpense)
  .delete(expenseController.deleteExpense);

// Restrict all routes to admin only after this middleware
router.use(authController.restrictTo('admin'));

// Admin routes can be added here

// Example:
// router
//   .route('/admin/stats')
//   .get(expenseController.getAdminExpenseStats);

export default router;
