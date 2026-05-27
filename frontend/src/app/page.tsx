import Link from "next/link";
import { ArrowRight, PieChart, Wallet, Zap } from "lucide-react";
import FeedbackForm from "@/components/FeedbackForm";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col items-center justify-center relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>

      <div className="z-10 text-center max-w-4xl px-6 py-20">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20">
            <PieChart size={48} className="text-blue-400" />
          </div>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          Expense Manager
        </h1>
        
        <p className="text-xl md:text-2xl text-slate-300 mb-10 leading-relaxed">
          Quản lý chi tiêu thông minh, thiết lập ngân sách và theo dõi dòng tiền của bạn với sự trợ giúp của AI.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/login" className="px-8 py-4 bg-blue-500 hover:bg-blue-600 transition-all rounded-full font-semibold text-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30">
            Đăng nhập ngay <ArrowRight size={20} />
          </Link>
          <Link href="/register" className="px-8 py-4 bg-white/10 hover:bg-white/20 transition-all rounded-full font-semibold text-lg flex items-center justify-center backdrop-blur-md border border-white/10">
            Tạo tài khoản mới
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left mb-16">
          <div className="p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm transition-all hover:-translate-y-2 hover:bg-white/10">
            <Wallet className="text-purple-400 mb-4" size={32} />
            <h3 className="text-xl font-bold mb-2">Quản lý dòng tiền</h3>
            <p className="text-slate-400">Ghi chép thu chi dễ dàng và phân loại chi tiết từng khoản mục rõ ràng.</p>
          </div>
          <div className="p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm transition-all hover:-translate-y-2 hover:bg-white/10">
            <PieChart className="text-blue-400 mb-4" size={32} />
            <h3 className="text-xl font-bold mb-2">Báo cáo trực quan</h3>
            <p className="text-slate-400">Biểu đồ thống kê sinh động giúp bạn nhìn rõ bức tranh tài chính tổng thể.</p>
          </div>
          <div className="p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm transition-all hover:-translate-y-2 hover:bg-white/10">
            <Zap className="text-yellow-400 mb-4" size={32} />
            <h3 className="text-xl font-bold mb-2">Tích hợp AI</h3>
            <p className="text-slate-400">Nhập liệu siêu tốc bằng câu văn tự nhiên, AI sẽ tự động bóc tách số liệu.</p>
          </div>
        </div>

        <div className="flex justify-center w-full">
          <FeedbackForm />
        </div>
      </div>
    </div>
  );
}
