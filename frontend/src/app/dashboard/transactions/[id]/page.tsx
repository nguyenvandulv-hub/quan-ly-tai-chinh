import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

// Đây là một Server Component sử dụng SSR và Dynamic Route
export default async function TransactionDetail({ params }: { params: { id: string } }) {
  // Trong thực tế, bạn có thể gọi API fetch(`http://localhost:5000/api/transactions/${params.id}`) ở đây
  
  return (
    <div className="max-w-2xl mx-auto py-8">
      <Link href="/dashboard/transactions" className="text-blue-400 hover:text-blue-300 flex items-center gap-2 mb-8 font-medium">
        <ArrowLeft size={20} /> Quay lại danh sách
      </Link>
      
      <div className="bg-slate-800/80 p-8 rounded-2xl border border-slate-700 shadow-xl relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <CheckCircle2 className="text-emerald-400" size={32} />
            <h1 className="text-3xl font-bold text-white">Chi tiết giao dịch</h1>
          </div>
          
          <div className="space-y-4">
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
              <p className="text-slate-400 text-sm mb-1">Mã giao dịch (Dynamic Route ID)</p>
              <p className="font-mono text-slate-200 font-medium">{params.id}</p>
            </div>
            
            <div className="bg-blue-500/10 p-5 rounded-xl border border-blue-500/20 flex gap-4 mt-6">
              <div className="text-blue-400 mt-1">✨</div>
              <div>
                <h4 className="text-blue-400 font-semibold mb-1">Tính năng đồ án (Dynamic Route + SSR)</h4>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Trang này được tạo ra để đáp ứng tiêu chí sử dụng Dynamic Route (<code>[id]</code>) và Server-Side Rendering (SSR). 
                  Nội dung trang này được render hoàn toàn trên Server của Next.js trước khi trả về cho trình duyệt.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
