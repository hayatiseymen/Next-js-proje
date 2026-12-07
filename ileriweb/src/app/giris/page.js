"use client";
import { useState, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

export default function GirisYap() {
  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [hata, setHata] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const handleGiris = async (e) => {
    e.preventDefault();
    setHata("");
    setYukleniyor(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: sifre,
    });

    setYukleniyor(false);

    if (error) {
      setHata("E-posta veya şifre hatalı!");
      toast.error("E-posta veya şifre hatalı!");
    } else {
      toast.success("Hoş geldiniz!");
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="bg-[#f8fafc] flex items-center justify-center py-16 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-3xl font-black text-gray-800 mb-2 text-center">Hoş Geldiniz</h2>
        <p className="text-gray-500 text-center mb-8 text-sm">
          GustoFood hesabınıza giriş yapın.
        </p>

        {hata && (
          <div className="bg-red-50 text-red-500 p-3 rounded-xl mb-4 text-sm font-medium">
            {hata}
          </div>
        )}

        <form onSubmit={handleGiris} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">E-POSTA</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#D25E38]"
              placeholder="ornek@email.com"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">ŞİFRE</label>
            <input
              type="password"
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              required
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#D25E38]"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={yukleniyor}
            className="w-full bg-[#D25E38] text-white py-3 rounded-xl font-bold hover:bg-[#b84e2c] transition shadow-md disabled:opacity-60 cursor-pointer"
          >
            {yukleniyor ? "Giriş yapılıyor..." : "Giriş Yap"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          Hesabınız yok mu?{" "}
          <Link href="/kayit" className="text-[#D25E38] font-bold hover:underline">
            Kayıt Ol
          </Link>
        </p>
      </div>
    </div>
  );
}