const prisma = require('../lib/prisma');

// Valid categories (matches Prisma enum)
const VALID_CATEGORIES = ['FOOD', 'TRANSPORT', 'SHOPPING', 'HEALTH', 'ENTERTAINMENT', 'UTILITIES', 'OTHER'];

// GET /api/expenses
const getExpenses = async (req, res, next) => {
  try {
    const { category, startDate, endDate, page = 1, limit = 20, search } = req.query;

    // Build where clause
    const where = { userId: req.userId };

    if (category && VALID_CATEGORIES.includes(category.toUpperCase())) {
      where.category = category.toUpperCase();
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    if (search) {
      where.description = {
        contains: search,
        mode: 'insensitive',
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Fetch expenses + total count
    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        orderBy: { date: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.expense.count({ where }),
    ]);

    res.json({
      expenses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/expenses
const createExpense = async (req, res, next) => {
  try {
    const { amount, category, date, description } = req.body;

    // Validate
    if (!amount || !category || !date) {
      return res.status(400).json({ message: 'Amount, category, and date are required.' });
    }

    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ message: 'Amount must be a positive number.' });
    }

    if (!VALID_CATEGORIES.includes(category.toUpperCase())) {
      return res.status(400).json({ message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}` });
    }

    const expense = await prisma.expense.create({
      data: {
        amount: parseFloat(amount),
        category: category.toUpperCase(),
        date: new Date(date),
        description: description || null,
        userId: req.userId,
      },
    });

    res.status(201).json({ message: 'Expense created.', expense });
  } catch (error) {
    next(error);
  }
};

// PUT /api/expenses/:id
const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount, category, date, description } = req.body;

    // Find and verify ownership
    const existing = await prisma.expense.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Expense not found.' });
    }
    if (existing.userId !== req.userId) {
      return res.status(403).json({ message: 'You can only edit your own expenses.' });
    }

    // Validate
    if (amount !== undefined && (typeof amount !== 'number' || amount <= 0)) {
      return res.status(400).json({ message: 'Amount must be a positive number.' });
    }

    if (category && !VALID_CATEGORIES.includes(category.toUpperCase())) {
      return res.status(400).json({ message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}` });
    }

    const expense = await prisma.expense.update({
      where: { id },
      data: {
        ...(amount !== undefined && { amount: parseFloat(amount) }),
        ...(category && { category: category.toUpperCase() }),
        ...(date && { date: new Date(date) }),
        ...(description !== undefined && { description: description || null }),
      },
    });

    res.json({ message: 'Expense updated.', expense });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/expenses/:id
const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Find and verify ownership
    const existing = await prisma.expense.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Expense not found.' });
    }
    if (existing.userId !== req.userId) {
      return res.status(403).json({ message: 'You can only delete your own expenses.' });
    }

    await prisma.expense.delete({ where: { id } });

    res.json({ message: 'Expense deleted.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/expenses/summary
const getSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Category totals (all time for the user)
    const categoryTotals = await prisma.expense.groupBy({
      by: ['category'],
      where: { userId: req.userId },
      _sum: { amount: true },
      _count: true,
      orderBy: { _sum: { amount: 'desc' } },
    });

    // Monthly totals for last 6 months
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const allExpenses = await prisma.expense.findMany({
      where: {
        userId: req.userId,
        date: { gte: sixMonthsAgo },
      },
      select: { amount: true, date: true },
    });

    // Group by month
    const monthlyMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap[key] = 0;
    }

    allExpenses.forEach((exp) => {
      const d = new Date(exp.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyMap[key] !== undefined) {
        monthlyMap[key] += exp.amount;
      }
    });

    const monthlyTotals = Object.entries(monthlyMap).map(([month, total]) => ({
      month,
      total: parseFloat(total.toFixed(2)),
    }));

    // Current month stats
    const currentMonthExpenses = await prisma.expense.aggregate({
      where: {
        userId: req.userId,
        date: { gte: currentMonthStart, lte: currentMonthEnd },
      },
      _sum: { amount: true },
      _count: true,
    });

    // Biggest category this month
    const currentMonthCategories = await prisma.expense.groupBy({
      by: ['category'],
      where: {
        userId: req.userId,
        date: { gte: currentMonthStart, lte: currentMonthEnd },
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: 1,
    });

    res.json({
      categoryTotals: categoryTotals.map((ct) => ({
        category: ct.category,
        total: parseFloat((ct._sum.amount || 0).toFixed(2)),
        count: ct._count,
      })),
      monthlyTotals,
      currentMonth: {
        total: parseFloat((currentMonthExpenses._sum.amount || 0).toFixed(2)),
        transactionCount: currentMonthExpenses._count,
        biggestCategory: currentMonthCategories[0]?.category || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getExpenses, createExpense, updateExpense, deleteExpense, getSummary };
