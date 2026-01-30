import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, 'Please provide a description for the expense'],
      trim: true,
      maxlength: [200, 'Description cannot be more than 200 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Please provide the expense amount'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      enum: {
        values: [
          'Housing',
          'Transportation',
          'Food',
          'Utilities',
          'Insurance',
          'Healthcare',
          'Saving & Debt',
          'Personal Spending',
          'Entertainment',
          'Other',
        ],
        message: 'Please select a valid category',
      },
    },
    date: {
      type: Date,
      required: [true, 'Please provide the date of the expense'],
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: [true, 'Expense must belong to a user'],
    },
    receipt: {
      type: String,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot be more than 500 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for better query performance
expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1 });

expenseSchema.pre(/^find/, function (next) {
  this.populate({
    path: 'user',
    select: 'name email',
  });
  next();
});

// Static method to get category totals
expenseSchema.statics.getCategoryTotals = async function (userId, startDate, endDate) {
  const matchQuery = {
    user: userId,
  };

  if (startDate && endDate) {
    matchQuery.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };
  }

  return this.aggregate([
    {
      $match: matchQuery,
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { total: -1 },
    },
  ]);
};

// Static method to get monthly summaries
expenseSchema.statics.getMonthlySummary = async function (userId, year) {
  const matchQuery = {
    user: userId,
  };

  if (year) {
    const startDate = new Date(Date.UTC(year, 0, 1));
    const endDate = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
    matchQuery.date = {
      $gte: startDate,
      $lte: endDate,
    };
  }

  return this.aggregate([
    {
      $match: matchQuery,
    },
    {
      $group: {
        _id: { $month: '$date' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);
};

const Expense = mongoose.model('Expense', expenseSchema);

export default Expense;
