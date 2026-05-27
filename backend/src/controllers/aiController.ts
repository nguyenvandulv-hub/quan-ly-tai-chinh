import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Transaction from '../models/Transaction';
import Budget from '../models/Budget';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Khởi tạo Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const getAISuggestions = async (req: AuthRequest, res: Response) => {
  try {
    const currentMonth = new Date().toISOString().slice(0, 7);
    
    // Lấy dữ liệu giao dịch tháng này
    const transactions = await Transaction.find({ 
      user: req.user._id,
      date: { $gte: new Date(currentMonth + '-01') }
    }).populate('category', 'name');

    // Phân loại tổng thu và tổng chi
    const totalIncome = transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'Expense');
    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

    // Tính toán chi tiêu theo từng danh mục
    const expenseByCategory: Record<string, number> = {};
    expenses.forEach(t => {
      const catName = (t.category as any)?.name || "Khác";
      expenseByCategory[catName] = (expenseByCategory[catName] || 0) + t.amount;
    });

    // Gom dữ liệu thành một chuỗi prompt để gửi cho AI
    let prompt = `Bạn là một chuyên gia tư vấn tài chính cá nhân. Hãy phân tích tình hình tài chính của tôi trong tháng này và đưa ra 3 lời khuyên ngắn gọn, súc tích, hài hước để giúp tôi tiết kiệm hơn.\n\n`;
    prompt += `TỔNG THU NHẬP: ${totalIncome.toLocaleString()} VNĐ\n`;
    prompt += `TỔNG CHI TIÊU: ${totalExpense.toLocaleString()} VNĐ\n\n`;
    prompt += `CHI TIẾT CHI TIÊU:\n`;
    
    Object.keys(expenseByCategory).forEach(cat => {
      prompt += `- ${cat}: ${expenseByCategory[cat].toLocaleString()} VNĐ\n`;
    });

    if (totalExpense > totalIncome && totalIncome > 0) {
      prompt += `\nLưu ý: Tôi đang chi tiêu vượt quá thu nhập!`;
    }

    // Gọi Gemini API
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.json({ suggestion: text });
  } catch (error) {
    console.error("Lỗi khi gọi AI:", error);
    res.status(500).json({ message: "Không thể lấy gợi ý từ AI lúc này" });
  }
};
