"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Filter, X, Download, Edit2, Trash2, Eye } from "lucide-react";
import * as XLSX from 'xlsx';
import api from "@/lib/api";
import Link from "next/link";

export default function Transactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("Expense");
  const [categoryId, setCategoryId] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState("");

  const openCreateModal = () => {
    setIsEditing(false);
    setEditingId("");
    setAmount("");
    setType("Expense");
    setNotes("");
    setCategoryId("");
    setDate(new Date().toISOString().slice(0, 10));
    setIsModalOpen(true);
  };

  const openEditModal = (t: any) => {
    setIsEditing(true);
    setEditingId(t._id);
    setAmount(t.amount.toString());
    setType(t.type);
    setNotes(t.notes || "");
    setCategoryId(t.category?._id || "");
    setDate(new Date(t.date).toISOString().slice(0, 10));
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc muốn xóa giao dịch này?")) {
      try {
        await api.delete(`/transactions/${id}`);
        fetchData();
      } catch (error) {
        alert("Lỗi khi xóa giao dịch");
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [txRes, catRes] = await Promise.all([
        api.get('/transactions'),
        api.get('/categories')
      ]);
      setTransactions(txRes.data);
      setCategories(catRes.data);
    } catch (error) {
      console.error("Lỗi:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let finalCategoryId = categoryId;
      
      if (!finalCategoryId) {
        // Nếu lười chọn mà danh sách trống thì tự tạo 1 cái mặc định
        if (categories.filter(c => c.type === type).length === 0) {
          const newCat = await api.post('/categories', { name: type === "Income" ? "Lương/Thưởng" : "Chi tiêu chung", type });
          finalCategoryId = newCat.data._id;
        } else {
          finalCategoryId = categories.filter(c => c.type === type)[0]._id;
        }
      }

      if (isEditing) {
        await api.put(`/transactions/${editingId}`, {
          amount: Number(amount),
          type,
          category: finalCategoryId,
          notes,
          date
        });
      } else {
        await api.post('/transactions', {
          amount: Number(amount),
          type,
          category: finalCategoryId,
          notes,
          date
        });
      }
      
      setIsModalOpen(false);
      setAmount("");
      setNotes("");
      setCategoryId("");
      fetchData(); // Tải lại danh sách
    } catch (error) {
      console.error("Lỗi khi thêm giao dịch:", error);
      alert("Lỗi khi thêm giao dịch. Vui lòng thử lại!");
    }
  };

  const handleExportExcel = () => {
    if (transactions.length === 0) {
      alert("Không có dữ liệu để xuất!");
      return;
    }

    const exportData = transactions.map((t, index) => ({
      "STT": index + 1,
      "Ngày giao dịch": new Date(t.date).toLocaleDateString('vi-VN'),
      "Loại": t.type === 'Income' ? 'Thu nhập (+)' : 'Chi tiêu (-)',
      "Danh mục": t.category?.name || "Khác",
      "Số tiền (VNĐ)": t.amount,
      "Ghi chú": t.notes || ""
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Giao Dịch");
    
    // Format độ rộng cột
    const wscols = [
      {wch: 5}, {wch: 15}, {wch: 15}, {wch: 20}, {wch: 15}, {wch: 30}
    ];
    worksheet['!cols'] = wscols;

    XLSX.writeFile(workbook, "Bao_Cao_Giao_Dich.xlsx");
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Quản lý giao dịch</h1>
        <div className="flex gap-3">
          <button 
            onClick={handleExportExcel}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
          >
            <Download size={20} />
            Xuất Excel
          </button>
          <button 
            onClick={openCreateModal}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
          >
            <Plus size={20} />
            Thêm giao dịch
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm mb-6">
        {loading ? (
          <div className="text-center py-10 text-slate-400">Đang tải dữ liệu...</div>
        ) : (
          <div className="space-y-4">
            {transactions.length === 0 ? (
              <div className="text-center py-20 text-slate-500">
                <p className="text-lg">Bạn chưa có giao dịch nào.</p>
                <p className="text-sm mt-2">Hãy bấm nút "Thêm giao dịch" ở trên để tạo mới nhé!</p>
              </div>
            ) : (
              transactions.map((t) => (
                <div key={t._id} className="flex justify-between items-center p-4 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-all border border-transparent hover:border-slate-700 group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-2xl">
                      {t.type === 'Income' ? '💰' : '💸'}
                    </div>
                    <div>
                      <p className="font-bold text-white text-lg">{t.notes || t.category?.name || "Giao dịch"}</p>
                      <p className="text-sm text-slate-400">
                        {new Date(t.date).toLocaleDateString('vi-VN')} • {t.category?.name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEditModal(t)} className="p-2 text-slate-400 hover:text-blue-400 bg-slate-900 rounded-lg hover:bg-slate-950 transition-all shadow-sm" title="Sửa">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(t._id)} className="p-2 text-slate-400 hover:text-red-400 bg-slate-900 rounded-lg hover:bg-slate-950 transition-all shadow-sm" title="Xóa">
                        <Trash2 size={16} />
                      </button>
                      <Link href={`/dashboard/transactions/${t._id}`} className="p-2 text-slate-400 hover:text-emerald-400 bg-slate-900 rounded-lg hover:bg-slate-950 transition-all shadow-sm" title="Xem chi tiết">
                        <Eye size={16} />
                      </Link>
                    </div>
                    <p className={`font-bold text-xl min-w-[120px] ${t.type === 'Income' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.type === 'Income' ? '+' : '-'} {t.amount.toLocaleString()} đ
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modal Thêm Giao Dịch */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">{isEditing ? "Sửa giao dịch" : "Thêm giao dịch mới"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <button type="button" onClick={() => setType("Expense")} className={`py-2 rounded-lg font-medium border transition-all ${type === 'Expense' ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>Chi tiêu</button>
                <button type="button" onClick={() => setType("Income")} className={`py-2 rounded-lg font-medium border transition-all ${type === 'Income' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>Thu nhập</button>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Số tiền (VNĐ)</label>
                <input type="number" required value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="Ví dụ: 50000" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Ngày giao dịch</label>
                <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Ghi chú (Tên giao dịch)</label>
                <input type="text" required value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="Ví dụ: Trà sữa Gongcha" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Danh mục</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500">
                  <option value="">-- Chọn danh mục --</option>
                  {categories.filter(c => c.type === type).map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-500 mt-2">Vào tab "Danh mục" ở menu bên trái để tạo thêm.</p>
              </div>

              <button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition-all mt-6">
                {isEditing ? "Lưu thay đổi" : "Lưu giao dịch"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
