import express from 'express';
import { getTransactions, createTransaction, deleteTransaction, updateTransaction } from '../controllers/transactionController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/')
  .get(protect, getTransactions)
  .post(protect, createTransaction);

router.route('/:id')
  .delete(protect, deleteTransaction)
  .put(protect, updateTransaction);

export default router;
