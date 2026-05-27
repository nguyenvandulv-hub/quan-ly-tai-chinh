import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Budget from '../models/Budget';

export const getBudgets = async (req: AuthRequest, res: Response) => {
  const budgets = await Budget.find({ user: req.user._id }).populate('category', 'name');
  res.json(budgets);
};

export const createOrUpdateBudget = async (req: AuthRequest, res: Response) => {
  const { amount, category, month } = req.body;
  
  if (!amount || !category || !month) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  let budget = await Budget.findOne({ user: req.user._id, category, month });

  if (budget) {
    budget.amount = amount;
    await budget.save();
    res.json(budget);
  } else {
    budget = await Budget.create({
      amount,
      category,
      user: req.user._id,
      month,
    });
    res.status(201).json(budget);
  }
};

export const deleteBudget = async (req: AuthRequest, res: Response) => {
  const budget = await Budget.findById(req.params.id);

  if (!budget) {
    return res.status(404).json({ message: 'Budget not found' });
  }

  if (budget.user.toString() !== req.user._id.toString()) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  await budget.deleteOne();
  res.json({ message: 'Budget removed' });
};
