"use client"

import { useActionState } from "react";
import { submitFeedback } from "@/app/actions";
import { Send } from "lucide-react";

export default function FeedbackForm() {
  const [state, formAction, isPending] = useActionState(submitFeedback, null);

  return (
    <div className="mt-16 w-full max-w-2xl bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-md">
      <h3 className="text-2xl font-bold mb-4 text-white">Đóng góp ý kiến (Dùng Server Actions)</h3>
      <p className="text-slate-400 mb-6 text-sm">Form này sử dụng tính năng Server Actions mới nhất của Next.js 14 thay vì gọi API REST truyền thống.</p>
      
      {state && (
        <div className={`p-4 rounded-lg mb-6 ${state.success ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' : 'bg-red-500/20 text-red-400 border border-red-500/50'}`}>
          {state.message}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <input 
            type="email" 
            name="email" 
            placeholder="Email của bạn" 
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500" 
            required 
          />
        </div>
        <div>
          <textarea 
            name="message" 
            placeholder="Ý kiến đóng góp..." 
            rows={3} 
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500" 
            required 
          />
        </div>
        <button 
          type="submit" 
          disabled={isPending}
          className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {isPending ? "Đang gửi..." : "Gửi ý kiến"} <Send size={16} />
        </button>
      </form>
    </div>
  );
}
