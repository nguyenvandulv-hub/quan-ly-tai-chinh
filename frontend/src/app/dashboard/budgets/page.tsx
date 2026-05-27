"use client";

import { useState, useEffect } from "react";
import { Plus, Target, X, Edit2, Trash2 } from "lucide-react";
import api from "@/lib/api";

export default function Budgets() {
  const [budgets, setBudgets] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  
  // Dùng tháng hiện tại làm mặc định
  const currentMonth = new Date().toISOString().slice(0, 7); // Format: "YYYY-MM"

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bgRes, txRes, catRes] = await Promise.all([
        api.get('/budgets'),
        api.get('/transactions'),
        api.get('/categories')
      ]);
      setBudgets(bgRes.data);
      setTransactions(txRes.data);
      setCategories(catRes.data);
    } catch (error) {
      console.error("Lỗi:", error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setAmount("");
    setCategoryId("");
    setIsModalOpen(true);
  };

  const openEditModal = (budget: any) => {
    setIsEditing(true);
    setAmount(budget.amount.toString());
    setCategoryId(budget.category?._id || "");
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc muốn xóa ngân sách này? Các giao dịch cũ vẫn sẽ được giữ lại.")) {
      try {
        await api.delete(`/budgets/${id}`);
        fetchData();
      } catch (error: any) {
        alert(error.response?.data?.message || "Không thể xóa ngân sách này");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/budgets', {
        amount: Number(amount),
        category: categoryId,
        month: currentMonth
      });
      setIsModalOpen(false);
      setAmount("");
      setCategoryId("");
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || "Lỗi khi lưu ngân sách");
    }
  };

  // Tính toán số tiền đã chi tiêu cho từng danh mục trong tháng hiện tại
  const calculateSpent = (catId: string) => {
    return transactions
      .filter(t => 
        t.category?._id === catId && 
        t.type === 'Expense' && 
        t.date.startsWith(currentMonth)
      )
      .reduce((sum, t) => sum + t.amount, 0);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Quản lý Ngân sách</h1>
          <p className="text-slate-400">Tháng {currentMonth.split('-')[1]} năm {currentMonth.split('-')[0]}</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
        >
          <Plus size={20} />
          Tạo ngân sách
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 text-center py-20 text-slate-400">Đang tải dữ liệu...</div>
        ) : budgets.length === 0 ? (
          <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
            <Target size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-xl font-bold text-white mb-2">Chưa có ngân sách nào</p>
            <p>Hãy thiết lập giới hạn chi tiêu để quản lý tiền bạc tốt hơn!</p>
          </div>
        ) : (
          budgets.map((b) => {
            const spent = calculateSpent(b.category?._id);
            const percentage = Math.min(Math.round((spent / b.amount) * 100), 100);
            const isOverBudget = spent >= b.amount;
            const isWarning = percentage >= 80 && !isOverBudget;

            let barColor = "bg-emerald-500";
            if (isOverBudget) barColor = "bg-red-500";
            else if (isWarning) barColor = "bg-yellow-500";

            return (
              <div key={b._id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-emerald-500/20 rounded-lg">
                      <Target className="text-emerald-400" size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{b.category?.name || "Danh mục bị xóa"}</h3>
                      <p className="text-sm text-slate-400">
                        Đã tiêu {spent.toLocaleString()} đ
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex items-start gap-4">
                    <div>
                      <p className="font-bold text-white">{b.amount.toLocaleString()} đ</p>
                      <p className="text-xs text-slate-400">Giới hạn</p>
                    </div>
                    
                    {/* Nút Edit & Delete */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEditModal(b)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all" title="Sửa ngân sách">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(b._id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all" title="Xóa ngân sách">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className={isOverBudget ? "text-red-400 font-bold" : "text-slate-400"}>
                      {isOverBudget ? "VƯỢT NGÂN SÁCH!" : isWarning ? "Sắp hết giới hạn" : "Đang an toàn"}
                    </span>
                    <span className="font-bold text-white">{percentage}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${barColor}`} 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 text-right">
                    Còn lại: <span className="font-semibold">{(b.amount - spent > 0 ? b.amount - spent : 0).toLocaleString()} đ</span>
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Thêm Ngân Sách */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">
                {isEditing ? "Sửa giới hạn chi tiêu" : "Thiết lập giới hạn chi tiêu"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Danh mục chi tiêu</label>
                <select 
                  required 
                  value={categoryId} 
                  onChange={(e) => setCategoryId(e.target.value)} 
                  disabled={isEditing}
                  className={`w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 ${isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <option value="">-- Chọn danh mục cần giới hạn --</option>
                  {categories.filter(c => c.type === 'Expense').map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
                {isEditing ? (
                  <p className="text-xs text-slate-500 mt-1">Không thể đổi danh mục khi sửa (Hãy xóa đi tạo lại)</p>
                ) : (
                  <p className="text-xs text-slate-500 mt-1">Chỉ áp dụng cho các danh mục Chi tiêu</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Số tiền tối đa (VNĐ)</label>
                <input type="number" required value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500" placeholder="Ví dụ: 3000000" />
              </div>
              
              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 rounded-lg transition-all mt-6">
                Lưu ngân sách
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
