import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  type: 'Income' | 'Expense';
  user: mongoose.Types.ObjectId;
}

const CategorySchema: Schema = new Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Income', 'Expense'], required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export default mongoose.model<ICategory>('Category', CategorySchema);
