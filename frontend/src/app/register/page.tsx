"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { Wallet } from "lucide-react";
import Link from "next/link";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const registerSchema = z.object({
  name: z.string().min(2, { message: "Tên phải có ít nhất 2 ký tự" }),
  email: z.string().email({ message: "Định dạng email không hợp lệ" }),
  password: z.string()
    .min(6, { message: "Mật khẩu phải có ít nhất 6 ký tự" })
    .regex(/[A-Z]/, { message: "Mật khẩu phải chứa ít nhất 1 chữ in hoa" })
    .regex(/[0-9]/, { message: "Mật khẩu phải chứa ít nhất 1 chữ số" }),
});

type RegisterFormInputs = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [error, setError] = useState("");
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormInputs) => {
    setError("");
    
    try {
      const res = await axios.post("http://localhost:5000/api/auth/register", data);
      login(res.data, res.data.token);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Đăng ký thất bại. Bạn kiểm tra lại DB nhé.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <Wallet className="text-purple-400" size={32} />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-center text-white mb-2">Tạo tài khoản</h2>
          <p className="text-slate-400 text-center mb-8">Bắt đầu quản lý chi tiêu của bạn</p>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-400 p-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Họ tên</label>
              <input
                type="text"
                {...register("name")}
                className={`w-full bg-slate-900 border ${errors.name ? 'border-red-500 focus:border-red-500' : 'border-slate-700 focus:border-purple-500'} rounded-lg px-4 py-3 text-white focus:outline-none transition-all`}
                placeholder="Nguyễn Văn A"
              />
              {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
              <input
                type="email"
                {...register("email")}
                className={`w-full bg-slate-900 border ${errors.email ? 'border-red-500 focus:border-red-500' : 'border-slate-700 focus:border-purple-500'} rounded-lg px-4 py-3 text-white focus:outline-none transition-all`}
                placeholder="admin@example.com"
              />
              {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Mật khẩu</label>
              <input
                type="password"
                {...register("password")}
                className={`w-full bg-slate-900 border ${errors.password ? 'border-red-500 focus:border-red-500' : 'border-slate-700 focus:border-purple-500'} rounded-lg px-4 py-3 text-white focus:outline-none transition-all`}
                placeholder="••••••••"
              />
              {errors.password && <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-3 rounded-lg transition-all mt-4 disabled:opacity-50"
            >
              {isSubmitting ? "Đang xử lý..." : "Đăng ký ngay"}
            </button>
          </form>
          
          <div className="mt-6 text-center text-sm text-slate-400">
            Đã có tài khoản?{" "}
            <Link href="/login" className="text-purple-400 hover:text-purple-300 font-medium">
              Đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
