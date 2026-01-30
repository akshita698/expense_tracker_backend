import Expense from '../models/Expense.js';
import AppError from '../utils/appError.js';
import catchAsync from '../utils/catchAsync.js';
import APIFeatures from '../utils/apiFeatures.js';

// Helper function to filter fields
const filterObj = (obj, ...allowedFields) => {
  const newObj = {};
  Object.keys(obj).forEach((el) => {
    if (allowedFields.includes(el)) newObj[el] = obj[el];
  });
  return newObj;
};

// @desc    Create new expense
// @route   POST /api/expenses
// @access  Private
export const createExpense = catchAsync(async (req, res, next) => {
  // Allow nested routes
  if (!req.body.user) req.body.user = req.user.id;
  
  const filteredBody = filterObj(
    req.body,
    'description',
    'amount',
    'category',
    'date',
    'receipt',
    'notes'
  );

  const expense = await Expense.create(filteredBody);

  res.status(201).json({
    status: 'success',
    data: {
      expense,
    },
  });
});

// @desc    Get all expenses
// @route   GET /api/expenses
// @access  Private
export const getAllExpenses = catchAsync(async (req, res, next) => {
  // For nested GET /users/:userId/expenses
  let filter = {};
  if (req.params.userId) filter = { user: req.params.userId };
  if (req.user.role !== 'admin') filter.user = req.user.id;

  // Execute query
  const features = new APIFeatures(Expense.find(filter), req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const expenses = await features.query;
  const total = await Expense.countDocuments(features.filterQuery);
  const pages = Math.ceil(total / (req.query.limit * 1 || 10));

  // SEND RESPONSE
  res.status(200).json({
    status: 'success',
    results: expenses.length,
    total,
    pages,
    data: {
      expenses,
    },
  });
});

// @desc    Get single expense
// @route   GET /api/expenses/:id
// @access  Private
export const getExpense = catchAsync(async (req, res, next) => {
  let query = Expense.findById(req.params.id);
  
  if (req.user.role !== 'admin') {
    query = query.where('user').equals(req.user.id);
  }
  
  const expense = await query;

  if (!expense) {
    return next(new AppError('No expense found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      expense,
    },
  });
});

// @desc    Update expense
// @route   PATCH /api/expenses/:id
// @access  Private
export const updateExpense = catchAsync(async (req, res, next) => {
  const filteredBody = filterObj(
    req.body,
    'description',
    'amount',
    'category',
    'date',
    'receipt',
    'notes'
  );

  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    filteredBody,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!expense) {
    return next(new AppError('No expense found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      expense,
    },
  });
});

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private
export const deleteExpense = catchAsync(async (req, res, next) => {
  const expense = await Expense.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!expense) {
    return next(new AppError('No expense found with that ID', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// @desc    Get expense stats
// @route   GET /api/expenses/stats
// @access  Private
export const getExpenseStats = catchAsync(async (req, res, next) => {
  const stats = await Expense.aggregate([
    {
      $match: { user: req.user._id },
    },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        total: { $sum: '$amount' },
        avg: { $avg: '$amount' },
        min: { $min: '$amount' },
        max: { $max: '$amount' },
      },
    },
    {
      $sort: { total: -1 },
    },
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      stats,
    },
  });
});

// @desc    Get monthly expenses
// @route   GET /api/expenses/monthly-stats
// @access  Private
export const getMonthlyExpenses = catchAsync(async (req, res, next) => {
  const year = req.query.year * 1 || new Date().getFullYear();

  const plan = await Expense.aggregate([
    {
      $match: {
        user: req.user._id,
        date: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`),
        },
      },
    },
    {
      $group: {
        _id: { $month: '$date' },
        numExpenses: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        expenses: { $push: '$$ROOT' },
      },
    },
    {
      $addFields: { month: '$_id' },
    },
    {
      $project: {
        _id: 0,
      },
    },
    {
      $sort: { month: 1 },
    },
  ]);

  res.status(200).json({
    status: 'success',
    results: plan.length,
    data: {
      plan,
    },
  });
});
