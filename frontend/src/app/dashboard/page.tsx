"use client";

import { useState, useEffect } from "react";
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, Sparkles, Bot, BarChart2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend, Label, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import api from "@/lib/api";

export default function Dashboard() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [timeRange, setTimeRange] = useState("month"); // 'week', 'month', 'year'
  const [seeding, setSeeding] = useState(false);

  const handleAskAI = async () => {
    setAiLoading(true);
    try {
      const res = await api.get('/ai/suggest');
      setAiSuggestion(res.data.suggestion);
    } catch (error) {
      console.error(error);
      alert("Lỗi khi kết nối với AI!");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSeedData = async () => {
    if (!confirm("Thao tác này sẽ tự động tạo 50 giao dịch ngẫu nhiên trong 6 tháng qua. Bạn đã sẵn sàng?")) return;
    setSeeding(true);
    try {
      const categories = (await api.get('/categories')).data;
      if (categories.length === 0) {
        alert("Vui lòng tạo ít nhất 1 danh mục Thu nhập & Chi tiêu ở menu Danh mục trước khi tạo dữ liệu mẫu!");
        setSeeding(false);
        return;
      }
      
      const incomeCat = categories.find((c: any) => c.type === 'Income') || categories[0];
      const expenseCats = categories.filter((c: any) => c.type === 'Expense');
      const expenses = expenseCats.length > 0 ? expenseCats : [categories[0]];

      const notes = ["Ăn sáng", "Đổ xăng", "Xem phim CGV", "Mua sắm Shopee", "Cà phê Highland", "Tiền điện nước", "Trà sữa Phúc Long", "Ăn nhậu bạn bè", "Mua sách", "Sửa xe"];
      const incomeNotes = ["Lương tháng", "Thưởng dự án", "Tiền lãi tiết kiệm", "Bán đồ cũ", "Bố mẹ cho", "Trúng số"];

      for (let i = 0; i < 50; i++) {
        const isExpense = Math.random() > 0.25; // 75% chi tiêu
        const cat = isExpense ? expenses[Math.floor(Math.random() * expenses.length)] : incomeCat;
        const note = isExpense ? notes[Math.floor(Math.random() * notes.length)] : incomeNotes[Math.floor(Math.random() * incomeNotes.length)];
        // Random số tiền: Chi tiêu từ 30k-1tr, Thu nhập từ 2tr-15tr
        const amount = isExpense ? Math.floor(Math.random() * 97 + 3) * 10000 : Math.floor(Math.random() * 130 + 20) * 100000;
        
        // Random ngày trong 6 tháng qua
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 180));

        await api.post('/transactions', {
          amount,
          type: isExpense ? 'Expense' : 'Income',
          category: cat._id,
          notes: note,
          date: date.toISOString().slice(0, 10)
        });
      }
      
      alert("Đã thêm 50 giao dịch thành công!");
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Có lỗi khi tạo dữ liệu mẫu!");
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const txRes = await api.get('/transactions');
        setTransactions(txRes.data);
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu dashboard:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Lọc giao dịch theo thời gian
  const now = new Date();
  const filteredTransactions = transactions.filter(t => {
    const tDate = new Date(t.date);
    if (timeRange === 'week') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return tDate >= oneWeekAgo && tDate <= now;
    } else if (timeRange === 'month') {
      return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
    } else if (timeRange === 'year') {
      return tDate.getFullYear() === now.getFullYear();
    }
    return true; // Tất cả
  });

  const income = filteredTransactions.filter((t) => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
  const expense = filteredTransactions.filter((t) => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = income - expense;

  // Data cho biểu đồ tròn (Chỉ tính chi tiêu)
  const expenseData = filteredTransactions
    .filter(t => t.type === 'Expense')
    .reduce((acc, t) => {
      const catName = t.category?.name || "Khác";
      acc[catName] = (acc[catName] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const chartData = Object.keys(expenseData).map(key => ({
    name: key,
    value: expenseData[key]
  })).sort((a, b) => b.value - a.value); // Sắp xếp từ lớn đến bé

  // Data cho Bar Chart (Thu - Chi theo ngày/tháng)
  const dailyDataObj: Record<string, { name: string; income: number; expense: number; sortKey: number }> = {};
  
  filteredTransactions.forEach(t => {
    const d = new Date(t.date);
    let key = "";
    let sortKey = 0;
    
    if (timeRange === 'year' || timeRange === 'all') {
      // Nhóm theo tháng nếu xem theo năm
      key = `Tháng ${d.getMonth() + 1}`;
      sortKey = d.getFullYear() * 12 + d.getMonth();
    } else {
      // Nhóm theo ngày nếu xem theo tuần/tháng
      key = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
      sortKey = d.getTime();
    }

    if (!dailyDataObj[key]) {
      dailyDataObj[key] = { name: key, income: 0, expense: 0, sortKey };
    }
    if (t.type === 'Income') dailyDataObj[key].income += t.amount;
    if (t.type === 'Expense') dailyDataObj[key].expense += t.amount;
  });

  const barChartData = Object.values(dailyDataObj).sort((a, b) => a.sortKey - b.sortKey);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e'];

  // Custom label cho Pie Chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return percent > 0.05 ? (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs font-bold drop-shadow-md">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    ) : null;
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-400">Đang tải dữ liệu Tổng quan...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          Tổng quan tài chính
          <button 
            onClick={handleSeedData}
            disabled={seeding}
            className="text-xs bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-3 py-1.5 rounded-full hover:bg-indigo-500/40 transition-all font-semibold"
          >
            {seeding ? "Đang tạo..." : "✨ Tạo 50 dữ liệu mẫu"}
          </button>
        </h1>
        <div className="bg-slate-800 rounded-lg p-1 border border-slate-700 flex">
          <button onClick={() => setTimeRange("week")} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${timeRange === 'week' ? 'bg-blue-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>Tuần</button>
          <button onClick={() => setTimeRange("month")} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${timeRange === 'month' ? 'bg-blue-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>Tháng</button>
          <button onClick={() => setTimeRange("year")} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${timeRange === 'year' ? 'bg-blue-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>Năm</button>
          <button onClick={() => setTimeRange("all")} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${timeRange === 'all' ? 'bg-blue-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>Tất cả</button>
        </div>
      </div>

      {/* AI Assistant Section */}
      <div className="bg-gradient-to-r from-indigo-900 to-purple-900 border border-indigo-500/30 rounded-2xl p-6 mb-8 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Bot size={120} />
        </div>
        <div className="relative z-10">
          <h3 className="text-xl font-bold mb-4 text-white flex items-center gap-2">
            <Sparkles className="text-purple-400" size={24} />
            Trợ lý Tài chính AI (Google Gemini)
          </h3>
          
          {!aiSuggestion ? (
            <div>
              <p className="text-indigo-200 mb-4 max-w-2xl">
                Bấm nút bên dưới để AI tổng hợp dữ liệu thu chi tháng này và đưa ra những lời khuyên thông minh giúp bạn quản lý tiền bạc tốt hơn!
              </p>
              <button 
                onClick={handleAskAI}
                disabled={aiLoading}
                className="bg-purple-500 hover:bg-purple-600 disabled:bg-purple-500/50 text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-all shadow-lg shadow-purple-500/20"
              >
                {aiLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span> 
                    Đang phân tích số liệu...
                  </span>
                ) : (
                  <><Bot size={20} /> Phân tích chi tiêu của tôi</>
                )}
              </button>
            </div>
          ) : (
            <div className="bg-black/20 rounded-xl p-5 border border-white/10 backdrop-blur-sm">
              <div className="prose prose-invert max-w-none text-indigo-50 whitespace-pre-wrap leading-relaxed">
                {aiSuggestion}
              </div>
              <button 
                onClick={handleAskAI}
                disabled={aiLoading}
                className="mt-4 text-sm text-purple-300 hover:text-white transition-colors underline flex items-center gap-2"
              >
                {aiLoading ? "Đang phân tích lại..." : "Yêu cầu phân tích lại"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <Wallet className="text-blue-400" size={24} />
            </div>
          </div>
          <p className="text-slate-400 font-medium mb-1">Số dư hiện tại</p>
          <h2 className="text-3xl font-bold text-white">{balance.toLocaleString()} đ</h2>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-emerald-500/20 rounded-lg">
              <ArrowDownRight className="text-emerald-400" size={24} />
            </div>
          </div>
          <p className="text-slate-400 font-medium mb-1">Tổng thu nhập</p>
          <h2 className="text-3xl font-bold text-emerald-400">{income.toLocaleString()} đ</h2>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-red-500/20 rounded-lg">
              <ArrowUpRight className="text-red-400" size={24} />
            </div>
          </div>
          <p className="text-slate-400 font-medium mb-1">Tổng chi tiêu</p>
          <h2 className="text-3xl font-bold text-red-400">{expense.toLocaleString()} đ</h2>
        </div>
      </div>

      {/* Biểu đồ xu hướng Thu - Chi */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8 shadow-sm">
        <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
          <BarChart2 className="text-emerald-400" size={24} />
          Biểu đồ Báo cáo Xu hướng Thu & Chi
        </h3>
        <div className="w-full h-80">
          {barChartData.length === 0 ? (
            <div className="flex items-center justify-center h-full text-slate-500">
              Chưa có dữ liệu giao dịch
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                <RechartsTooltip 
                  formatter={(value: any) => `${Number(value).toLocaleString()} đ`}
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} formatter={(value) => <span className="text-slate-300 font-medium">{value}</span>} />
                <Bar dataKey="income" name="Thu nhập" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="expense" name="Chi tiêu" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
            <TrendingUp className="text-blue-400" size={20} />
            Giao dịch gần đây
          </h3>
          <div className="space-y-4">
            {filteredTransactions.length === 0 ? (
              <p className="text-slate-500 text-center py-4">Chưa có giao dịch nào.</p>
            ) : (
              filteredTransactions.slice(0, 5).map((t) => (
                <div key={t._id} className="flex justify-between items-center p-4 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-all cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xl">
                      {t.type === 'Income' ? '💰' : '💸'}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{t.notes || (t.category?.name || "Giao dịch")}</p>
                      <p className="text-sm text-slate-400">{new Date(t.date).toLocaleDateString('vi-VN')}</p>
                    </div>
                  </div>
                  <p className={`font-bold ${t.type === 'Income' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {t.type === 'Income' ? '+' : '-'} {t.amount.toLocaleString()} đ
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col h-96 lg:h-auto">
          <h3 className="text-xl font-bold mb-6 text-white">Cơ cấu chi tiêu</h3>
          <div className="flex-1 w-full min-h-[250px]">
            {chartData.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-500">
                Chưa có dữ liệu chi tiêu
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart style={{ outline: 'none' }}>
                  <defs>
                    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="4" stdDeviation="6" floodOpacity="0.3" />
                    </filter>
                  </defs>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={75}
                    outerRadius={105}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    filter="url(#shadow)"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    <Label
                      value="Tổng chi"
                      position="centerBottom"
                      className="fill-slate-400 text-sm font-medium"
                      dy={-15}
                    />
                    <Label
                      value={`${(expense / 1000).toFixed(0)}k`}
                      position="centerTop"
                      className="fill-white text-3xl font-bold"
                      dy={15}
                    />
                  </Pie>
                  <RechartsTooltip 
                    formatter={(value: any) => `${Number(value).toLocaleString()} đ`}
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
                    itemStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                    cursor={{fill: 'transparent'}}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(value) => <span className="text-slate-300 font-medium">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
