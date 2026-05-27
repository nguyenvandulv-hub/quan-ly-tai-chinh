import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Transaction from '../models/Transaction';

export const getTransactions = async (req: AuthRequest, res: Response) => {
  const transactions = await Transaction.find({ user: req.user._id })
    .populate('category', 'name type')
    .sort({ date: -1 });
  res.json(transactions);
};

export const createTransaction = async (req: AuthRequest, res: Response) => {
  const { amount, type, category, date, notes } = req.body;
  
  if (!amount || !type || !category) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const transaction = await Transaction.create({
    amount,
    type,
    category,
    user: req.user._id,
    date: date || new Date(),
    notes,
  });

  res.status(201).json(transaction);
};

export const deleteTransaction = async (req: AuthRequest, res: Response) => {
  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    return res.status(404).json({ message: 'Transaction not found' });
  }

  if (transaction.user.toString() !== req.user._id.toString()) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  await transaction.deleteOne();
  res.json({ message: 'Transaction removed' });
};

export const updateTransaction = async (req: AuthRequest, res: Response) => {
  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    return res.status(404).json({ message: 'Transaction not found' });
  }

  if (transaction.user.toString() !== req.user._id.toString()) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  const { amount, type, category, date, notes } = req.body;
  transaction.amount = amount || transaction.amount;
  transaction.type = type || transaction.type;
  transaction.category = category || transaction.category;
  transaction.date = date || transaction.date;
  transaction.notes = notes || transaction.notes;

  const updatedTransaction = await transaction.save();
  res.json(updatedTransaction);
};
