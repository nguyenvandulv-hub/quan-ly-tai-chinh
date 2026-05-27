"use client";

import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X } from "lucide-react";
import api from "@/lib/api";

export default function Categories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("Expense");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (error) {
      console.error("Lỗi:", error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setName("");
    setType("Expense");
    setIsModalOpen(true);
  };

  const openEditModal = (cat: any) => {
    setEditingId(cat._id);
    setName(cat.name);
    setType(cat.type);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc muốn xóa danh mục này? Nó có thể làm hỏng các giao dịch cũ của bạn.")) {
      try {
        await api.delete(`/categories/${id}`);
        fetchData();
      } catch (error: any) {
        alert(error.response?.data?.message || "Không thể xóa danh mục này");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, { name, type });
      } else {
        await api.post('/categories', { name, type });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || "Lỗi khi lưu danh mục");
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Quản lý danh mục</h1>
        <button 
          onClick={openCreateModal}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
        >
          <Plus size={20} />
          Tạo danh mục
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm mb-6">
        {loading ? (
          <div className="text-center py-10 text-slate-400">Đang tải dữ liệu...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((c) => (
              <div key={c._id} className="flex justify-between items-center p-4 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-all border border-transparent hover:border-slate-700">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${c.type === 'Income' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                    {c.type === 'Income' ? 'THU' : 'CHI'}
                  </div>
                  <div>
                    <p className="font-bold text-white text-lg">{c.name}</p>
                    <p className="text-sm text-slate-400">
                      {c.user ? "Tự tạo" : "Mặc định hệ thống"}
                    </p>
                  </div>
                </div>
                
                {/* Chỉ hiện nút Sửa/Xóa với danh mục do user tạo */}
                {c.user && (
                  <div className="flex gap-2">
                    <button onClick={() => openEditModal(c)} className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => handleDelete(c._id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                      <Trash2 size={18} />
                    </button>
                  </div>
                )}
              </div>
            ))}
            
            {categories.length === 0 && (
              <div className="col-span-2 text-center py-10 text-slate-500">Chưa có danh mục nào.</div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">
                {editingId ? "Sửa danh mục" : "Tạo danh mục mới"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <button type="button" onClick={() => setType("Expense")} className={`py-2 rounded-lg font-medium border transition-all ${type === 'Expense' ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>Chi tiêu</button>
                <button type="button" onClick={() => setType("Income")} className={`py-2 rounded-lg font-medium border transition-all ${type === 'Income' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>Thu nhập</button>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Tên danh mục</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="Ví dụ: Lương công ty" />
              </div>

              <button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition-all mt-6">
                Lưu danh mục
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
