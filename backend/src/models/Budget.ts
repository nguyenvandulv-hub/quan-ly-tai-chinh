import mongoose, { Schema, Document } from 'mongoose';

export interface IBudget extends Document {
  amount: number;
  category: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  month: string;
}

const BudgetSchema: Schema = new Schema({
  amount: { type: Number, required: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model<IBudget>('Budget', BudgetSchema);
