"use client";
import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaClock,
  FaFire,
  FaStar,
  FaHeart,
  FaCartPlus,
  FaUsers,
  FaUtensils,
  FaTag,
  FaArrowLeft,
  FaMinus,
  FaPlus,
} from "react-icons/fa6";
import {
  sepeteEkleDB,
  sepetHaritasiGetir,
  sepetAdetGuncelleDB,
  favoriToggleDB,
  favoriIdleriniGetir,
  fiyatHesapla,
} from "@/lib/userData";

export default function UrunDetay() {
  const params = useParams();
  const [yemek, setYemek] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [favorideMi, setFavorideMi] = useState(false);
  const [sepetKaydi, setSepetKaydi] = useState(null);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    async function veriCek() {
      if (!params?.id) return;
      const { data } = await supabase
        .from("product2")
        .select("*")
        .eq("id", params.id)
        .single();

      if (data) setYemek(data);
      setLoading(false);
    }

    async function kullaniciVerisiYukle(aktifKullanici) {
      setUser(aktifKullanici);
      if (aktifKullanici && params?.id) {
        const [idler, harita] = await Promise.all([
          favoriIdleriniGetir(),
          sepetHaritasiGetir(),
        ]);
        const urunId = Number(params.id);
        setFavorideMi(idler.includes(urunId));
        setSepetKaydi(harita[urunId] || null);
      } else {
        setFavorideMi(false);
        setSepetKaydi(null);
      }
    }

    async function baslat() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      await kullaniciVerisiYukle(session?.user || null);
    }

    veriCek();
    baslat();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      await kullaniciVerisiYukle(session?.user || null);
    });

    const sepetDinle = async () => {
      if (!params?.id) return;
      const harita = await sepetHaritasiGetir();
      setSepetKaydi(harita[Number(params.id)] || null);
    };
    window.addEventListener("gusto:cart-updated", sepetDinle);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("gusto:cart-updated", sepetDinle);
    };
  }, [params, supabase]);

  const sepeteEkle = async () => {
    const sonuc = await sepeteEkleDB(yemek);
    if (sonuc.ok) {
      const harita = await sepetHaritasiGetir();
      setSepetKaydi(harita[yemek.id] || null);
      toast.success(sonuc.message);
    } else {
      toast.error(sonuc.message);
    }
  };

  const adetDegistir = async (yeniAdet) => {
    if (!sepetKaydi) return;
    const sonuc = await sepetAdetGuncelleDB(sepetKaydi.sepet_id, yeniAdet);
    if (sonuc.ok) {
      const harita = await sepetHaritasiGetir();
      setSepetKaydi(harita[yemek.id] || null);
      if (yeniAdet <= 0) {
        toast(`${yemek.isim} sepetten çıkarıldı.`, { icon: "🗑️" });
      }
    } else {
      toast.error("Sepet güncellenemedi.");
    }
  };

  const favoriDegistir = async () => {
    const sonuc = await favoriToggleDB(yemek);
    if (!sonuc.ok) {
      toast.error(sonuc.message);
      return;
    }
    if (sonuc.action === "added") {
      setFavorideMi(true);
      toast.success(sonuc.message);
    } else if (sonuc.action === "removed") {
      setFavorideMi(false);
      toast(sonuc.message, { icon: "💔" });
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#D25E38]/20 border-t-[#D25E38] rounded-full animate-spin" />
      </div>
    );
  }

  if (!yemek) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-gray-500 font-medium">
        <p>Yemek bulunamadı.</p>
        <Link
          href="/urunler"
          className="bg-[#D25E38] text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-[#b84e2c] transition"
        >
          Lezzetleri Keşfet
        </Link>
      </div>
    );
  }

  const ogunler = Array.isArray(yemek.meal_type) ? yemek.meal_type : [];
  const etiketler = Array.isArray(yemek.tags) ? yemek.tags : [];

  return (
    <div className="bg-[#f8fafc] py-8 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/urunler"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#D25E38] transition"
          >
            <FaArrowLeft /> Keşfet&apos;e Dön
          </Link>
        </div>

        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 flex flex-col md:flex-row mb-8">
          <div className="md:w-1/2 min-h-[360px] md:min-h-[440px]">
            <img
              src={yemek.image}
              alt={yemek.isim}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="md:w-1/2 p-8 lg:p-10 flex flex-col justify-center">
            <div className="flex justify-between items-start gap-4 mb-4">
              <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-800 leading-tight">
                {yemek.isim}
              </h1>
              <div className="flex items-center gap-1 bg-yellow-50 px-4 py-2 rounded-full text-yellow-600 font-bold text-sm shrink-0">
                <FaStar /> {yemek.rating}
                <span className="text-gray-400 font-normal ml-1">({yemek.review_count})</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 mb-5 border-y border-gray-100 py-4">
              <div className="flex items-center gap-2">
                <FaUsers className="text-[#D25E38]" />
                <span>
                  <strong>{yemek.servings}</strong> Kişilik
                </span>
              </div>
              <div className="flex items-center gap-2">
                <FaFire className="text-red-400" />
                <span>
                  <strong>{yemek.calories_per_serving}</strong> kcal
                </span>
              </div>
              <div className="flex items-center gap-2">
                <FaClock className="text-gray-400" />
                <span>{yemek.prep_time_minutes} dk Hazırlık</span>
              </div>
              <div className="flex items-center gap-2">
                <FaClock className="text-[#D25E38]" />
                <span>{yemek.cook_time_minutes} dk Pişirme</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-semibold">
              <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
                {yemek.difficulty}
              </span>
              <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
                {yemek.cuisine} Mutfağı
              </span>
              {ogunler.map((ogun, i) => (
                <span
                  key={i}
                  className="bg-[#FDF1ED] text-[#D25E38] px-3 py-1.5 rounded-full inline-flex items-center gap-1.5"
                >
                  <FaUtensils className="text-[10px]" /> {ogun}
                </span>
              ))}
            </div>

            {etiketler.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <FaTag className="text-gray-400 text-xs" />
                {etiketler.map((tag, i) => (
                  <span
                    key={i}
                    className="text-xs text-gray-500 bg-gray-50 border border-gray-200 px-2.5 py-0.5 rounded-md"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between mt-auto pt-2">
              <div className="text-4xl font-black text-[#D25E38]">
                {fiyatHesapla(yemek.id)} ₺
              </div>
              <div className="flex gap-3">
                {user && (
                  <>
                    <button
                      onClick={favoriDegistir}
                      className={`p-4 border rounded-2xl transition shadow-sm cursor-pointer ${
                        favorideMi
                          ? "bg-red-50 border-red-200 text-red-500"
                          : "bg-white border-gray-200 text-gray-400 hover:text-red-500"
                      }`}
                      title={favorideMi ? "Favorilerden Çıkar" : "Favorilere Ekle"}
                    >
                      <FaHeart size={20} />
                    </button>

                    {sepetKaydi ? (
                      <div className="flex items-center gap-2 bg-[#FDF1ED] border border-[#D25E38]/25 rounded-2xl px-2 py-1.5">
                        <button
                          type="button"
                          onClick={() => adetDegistir(sepetKaydi.adet - 1)}
                          className="w-10 h-10 flex items-center justify-center rounded-xl text-[#D25E38] hover:bg-[#D25E38] hover:text-white transition cursor-pointer"
                        >
                          <FaMinus size={14} />
                        </button>
                        <span className="w-8 text-center text-lg font-extrabold text-[#D25E38]">
                          {sepetKaydi.adet}
                        </span>
                        <button
                          type="button"
                          onClick={() => adetDegistir(sepetKaydi.adet + 1)}
                          className="w-10 h-10 flex items-center justify-center rounded-xl text-[#D25E38] hover:bg-[#D25E38] hover:text-white transition cursor-pointer"
                        >
                          <FaPlus size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={sepeteEkle}
                        className="bg-[#D25E38] text-white px-7 py-4 rounded-2xl font-bold hover:bg-[#b84e2c] transition shadow-md flex items-center gap-3 cursor-pointer"
                      >
                        <FaCartPlus size={20} /> Sepete Ekle
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 h-fit">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">Malzemeler</h2>
            <ul className="space-y-3">
              {yemek.ingredients?.map((malzeme, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-600">
                  <div className="w-2 h-2 bg-[#D25E38] rounded-full shrink-0"></div>
                  {malzeme}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">Nasıl Yapılır?</h2>
            <ol className="space-y-6">
              {yemek.instructions?.map((adim, i) => (
                <li key={i} className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 bg-[#FDF1ED] text-[#D25E38] rounded-full flex items-center justify-center font-bold">
                    {i + 1}
                  </span>
                  <p className="text-gray-600 mt-1 leading-relaxed">{adim}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}