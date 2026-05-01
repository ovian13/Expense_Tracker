const express = require('express');
const router = express.Router();
const {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSummary,
} = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');

// All expense routes require authentication
router.use(authMiddleware);

// Summary must come before :id to avoid matching "summary" as an id
router.get('/summary', getSummary);

router.get('/', getExpenses);
router.post('/', createExpense);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
