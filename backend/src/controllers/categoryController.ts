import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Category from '../models/Category';

export const getCategories = async (req: AuthRequest, res: Response) => {
  const categories = await Category.find({
    $or: [{ user: req.user._id }, { user: { $exists: false } }]
  });
  res.json(categories);
};

export const createCategory = async (req: AuthRequest, res: Response) => {
  const { name, type } = req.body;
  
  if (!name || !type) {
    return res.status(400).json({ message: 'Name and type are required' });
  }

  const category = await Category.create({
    name,
    type,
    user: req.user._id,
  });

  res.status(201).json(category);
};

export const deleteCategory = async (req: AuthRequest, res: Response) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({ message: 'Category not found' });
  }

  if (category.user && category.user.toString() !== req.user._id.toString()) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  await category.deleteOne();
  res.json({ message: 'Category removed' });
};

export const updateCategory = async (req: AuthRequest, res: Response) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({ message: 'Category not found' });
  }

  // Chặn sửa danh mục mặc định của hệ thống
  if (!category.user) {
    return res.status(400).json({ message: 'Cannot edit default categories' });
  }

  if (category.user.toString() !== req.user._id.toString()) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  category.name = req.body.name || category.name;
  category.type = req.body.type || category.type;

  const updatedCategory = await category.save();
  res.json(updatedCategory);
};
