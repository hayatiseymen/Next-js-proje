"use client";
import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaClock,
  FaStar,
  FaFire,
  FaHeart,
  FaChevronLeft,
  FaChevronRight,
  FaCartPlus,
  FaUsers,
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

export default function Home() {
  const [slaytYemekler, setSlaytYemekler] = useState([]);
  const [vitrinYemekler, setVitrinYemekler] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [user, setUser] = useState(null);
  const [favoriIdler, setFavoriIdler] = useState([]);
  const [sepetMap, setSepetMap] = useState({});
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    async function veriCek() {
      const { data } = await supabase.from("product2").select("*");
      if (data && data.length > 0) {
        const rastgele = [...data].sort(() => 0.5 - Math.random()).slice(0, 6);
        setSlaytYemekler(rastgele);
        const enIyiler = [...data].sort((a, b) => b.rating - a.rating).slice(0, 12);
        setVitrinYemekler(enIyiler);
      }
    }

    async function kullaniciVerisiYukle(aktifKullanici) {
      setUser(aktifKullanici);
      if (aktifKullanici) {
        const [idler, harita] = await Promise.all([
          favoriIdleriniGetir(),
          sepetHaritasiGetir(),
        ]);
        setFavoriIdler(idler);
        setSepetMap(harita);
      } else {
        setFavoriIdler([]);
        setSepetMap({});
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
      const harita = await sepetHaritasiGetir();
      setSepetMap(harita);
    };
    window.addEventListener("gusto:cart-updated", sepetDinle);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("gusto:cart-updated", sepetDinle);
    };
  }, [supabase]);

  const sonrakiSlayt = () => {
    setCurrentIndex((prev) => (prev === slaytYemekler.length - 1 ? 0 : prev + 1));
  };

  const oncekiSlayt = () => {
    setCurrentIndex((prev) => (prev === 0 ? slaytYemekler.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (slaytYemekler.length === 0 || isPaused) return;
    const interval = setInterval(() => {
      sonrakiSlayt();
    }, 5500);
    return () => clearInterval(interval);
  }, [slaytYemekler, isPaused]);

  const sepeteEkle = async (yemek, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const sonuc = await sepeteEkleDB(yemek);
    if (sonuc.ok) {
      const harita = await sepetHaritasiGetir();
      setSepetMap(harita);
      toast.success(sonuc.message);
    } else {
      toast.error(sonuc.message);
    }
  };

  const adetDegistir = async (yemek, yeniAdet, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const kayit = sepetMap[yemek.id];
    if (!kayit) return;

    const sonuc = await sepetAdetGuncelleDB(kayit.sepet_id, yeniAdet);
    if (sonuc.ok) {
      const harita = await sepetHaritasiGetir();
      setSepetMap(harita);
      if (yeniAdet <= 0) {
        toast(`${yemek.isim} sepetten çıkarıldı.`, { icon: "🗑️" });
      }
    } else {
      toast.error("Sepet güncellenemedi.");
    }
  };

  const favoriDegistir = async (yemek, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const sonuc = await favoriToggleDB(yemek);
    if (!sonuc.ok) {
      toast.error(sonuc.message);
      return;
    }
    if (sonuc.action === "added") {
      setFavoriIdler((prev) => [...prev, yemek.id]);
      toast.success(sonuc.message);
    } else if (sonuc.action === "removed") {
      setFavoriIdler((prev) => prev.filter((id) => id !== yemek.id));
      toast(sonuc.message, { icon: "💔" });
    }
  };

  if (slaytYemekler.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#D25E38]/20 border-t-[#D25E38] rounded-full animate-spin" />
      </div>
    );
  }

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FaStar key={i} className={i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"} />
      );
    }
    return stars;
  };

  return (
    <div className="bg-[#f8fafc] py-6 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* KAYMALI SLAYT (CAROUSEL) ALANI */}
        <div
          className="relative mb-12 rounded-2xl shadow-sm border border-gray-100 overflow-hidden bg-white group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div
            className="flex transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {slaytYemekler.map((item) => {
              const toplamSure =
                (item.prep_time_minutes || 0) + (item.cook_time_minutes || 0);
              const favorideMi = favoriIdler.includes(item.id);
              const sepetKaydi = sepetMap[item.id];

              return (
                <div
                  key={item.id}
                  className="w-full flex-shrink-0 flex flex-col md:flex-row h-auto md:h-[400px]"
                >
                  <Link
                    href={`/urunler/${item.id}`}
                    className="md:w-[45%] h-64 md:h-full relative bg-gray-200 block overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.isim}
                      className="w-full h-full object-cover hover:scale-105 transition duration-500"
                    />
                    {item.cuisine && (
                      <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-xs text-gray-700 text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                        {item.cuisine}
                      </span>
                    )}
                  </Link>

                  <div className="md:w-[55%] p-8 flex flex-col justify-center">
                    <div className="flex justify-between items-start gap-3 mb-2">
                      <Link href={`/urunler/${item.id}`} className="hover:text-[#D25E38] transition">
                        <h1 className="text-3xl font-extrabold text-gray-800 hover:text-[#D25E38] leading-tight transition">
                          {item.isim}
                        </h1>
                      </Link>
                      <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full text-yellow-600 font-bold text-sm shrink-0">
                        <FaStar /> {item.rating}
                      </div>
                    </div>

                    <p className="text-gray-500 text-sm mb-6 max-w-md line-clamp-2">
                      Bu lezzetli {item.cuisine} mutfağı tarifi, toplam{" "}
                      <span className="font-semibold text-gray-700">{toplamSure} dakikada</span>{" "}
                      servise hazır.
                    </p>

                    <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 mb-8 border-y border-gray-100 py-4">
                      <div className="flex items-center gap-2">
                        <FaUsers className="text-[#D25E38]" /> {item.servings} Kişilik
                      </div>
                      <div className="flex items-center gap-2">
                        <FaFire className="text-red-400" /> {item.calories_per_serving || "300"} kcal
                      </div>
                      <div className="flex items-center gap-2">
                        <FaClock className="text-gray-400" /> {item.prep_time_minutes || 0} dk Hazırlık
                      </div>
                      <div className="flex items-center gap-2">
                        <FaClock className="text-[#D25E38]" /> {item.cook_time_minutes || 0} dk Pişirme
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-auto">
                      <div className="text-3xl font-black text-[#D25E38]">
                        {fiyatHesapla(item.id)} ₺
                      </div>
                      <div className="flex items-center gap-3">
                        {user ? (
                          <>
                            <button
                              onClick={(e) => favoriDegistir(item, e)}
                              className={`p-3 border rounded-xl transition shadow-sm cursor-pointer ${
                                favorideMi
                                  ? "bg-red-50 border-red-200 text-red-500"
                                  : "bg-white border-gray-200 text-gray-400 hover:text-red-500"
                              }`}
                              title={favorideMi ? "Favorilerden Çıkar" : "Favorilere Ekle"}
                            >
                              <FaHeart />
                            </button>

                            {sepetKaydi ? (
                              <div className="flex items-center gap-1 bg-[#FDF1ED] border border-[#D25E38]/25 rounded-xl p-1">
                                <button
                                  type="button"
                                  onClick={(e) => adetDegistir(item, sepetKaydi.adet - 1, e)}
                                  className="w-9 h-9 flex items-center justify-center rounded-lg text-[#D25E38] hover:bg-[#D25E38] hover:text-white transition cursor-pointer"
                                >
                                  <FaMinus size={12} />
                                </button>
                                <span className="w-7 text-center text-sm font-bold text-[#D25E38]">
                                  {sepetKaydi.adet}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => adetDegistir(item, sepetKaydi.adet + 1, e)}
                                  className="w-9 h-9 flex items-center justify-center rounded-lg text-[#D25E38] hover:bg-[#D25E38] hover:text-white transition cursor-pointer"
                                >
                                  <FaPlus size={12} />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={(e) => sepeteEkle(item, e)}
                                className="bg-[#D25E38] text-white px-5 py-3 rounded-xl font-bold text-sm hover:bg-[#b84e2c] transition shadow-md flex items-center gap-2 cursor-pointer"
                              >
                                <FaCartPlus size={16} /> Sepete Ekle
                              </button>
                            )}
                          </>
                        ) : (
                          <Link
                            href={`/urunler/${item.id}`}
                            className="bg-[#D25E38] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#b84e2c] transition shadow-md flex items-center gap-2"
                          >
                            Tarifi İncele <FaChevronRight className="text-xs" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={oncekiSlayt}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 p-3 rounded-full shadow-md hover:bg-white text-gray-700 hover:text-[#D25E38] transition opacity-0 group-hover:opacity-100 z-10 cursor-pointer"
          >
            <FaChevronLeft />
          </button>
          <button
            onClick={sonrakiSlayt}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 p-3 rounded-full shadow-md hover:bg-white text-gray-700 hover:text-[#D25E38] transition opacity-0 group-hover:opacity-100 z-10 cursor-pointer"
          >
            <FaChevronRight />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 md:left-[22.5%] flex items-center gap-2 z-10 bg-black/35 backdrop-blur-sm px-3 py-1.5 rounded-full">
            {slaytYemekler.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  currentIndex === idx ? "w-6 bg-[#D25E38]" : "w-2 bg-white/75 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </div>

        {/* ÖNE ÇIKANLAR LİSTESİ */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
            Öne Çıkan Lezzetler
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {vitrinYemekler.map((yemek) => {
              const favorideMi = favoriIdler.includes(yemek.id);
              const sepetKaydi = sepetMap[yemek.id];

              return (
                <div
                  key={yemek.id}
                  className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col group"
                >
                  <div className="h-44 relative overflow-hidden">
                    <Link href={`/urunler/${yemek.id}`}>
                      <img
                        src={yemek.image}
                        alt={yemek.isim}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    </Link>
                    {yemek.cuisine && (
                      <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-gray-700 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                        {yemek.cuisine}
                      </span>
                    )}
                    {user && (
                      <button
                        onClick={(e) => favoriDegistir(yemek, e)}
                        className={`absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow transition z-10 cursor-pointer ${
                          favorideMi ? "text-red-500" : "text-gray-400 hover:text-red-500"
                        }`}
                        title={favorideMi ? "Favorilerden Çıkar" : "Favorilere Ekle"}
                      >
                        <FaHeart size={14} />
                      </button>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between">
                    <div>
                      <Link href={`/urunler/${yemek.id}`}>
                        <h3 className="text-base font-bold text-gray-800 hover:text-[#D25E38] transition mb-1 line-clamp-1">
                          {yemek.isim}
                        </h3>
                      </Link>
                      <div className="flex items-center gap-1 text-[10px] mb-2.5">
                        {renderStars(yemek.rating)}{" "}
                        <span className="text-gray-400 ml-1">
                          {yemek.rating} ({yemek.review_count})
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-gray-500">
                        <span className="flex items-center gap-1">
                          <FaUsers className="text-[#D25E38]" /> {yemek.servings} Kişilik
                        </span>
                        <span className="flex items-center gap-1">
                          <FaClock className="text-gray-400" />{" "}
                          {(yemek.prep_time_minutes || 0) + (yemek.cook_time_minutes || 0)} dk
                        </span>
                        <span className="flex items-center gap-1">
                          <FaFire className="text-red-400" /> {yemek.calories_per_serving} kcal
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50 gap-2">
                      <span className="font-extrabold text-lg text-[#D25E38] shrink-0">
                        {fiyatHesapla(yemek.id)} ₺
                      </span>

                      {user ? (
                        sepetKaydi ? (
                          <div className="flex items-center bg-[#FDF1ED] border border-[#D25E38]/25 rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={(e) => adetDegistir(yemek, sepetKaydi.adet - 1, e)}
                              className="w-7 h-7 flex items-center justify-center rounded-md text-[#D25E38] hover:bg-[#D25E38] hover:text-white transition cursor-pointer"
                            >
                              <FaMinus size={10} />
                            </button>
                            <span className="w-6 text-center text-xs font-bold text-[#D25E38]">
                              {sepetKaydi.adet}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => adetDegistir(yemek, sepetKaydi.adet + 1, e)}
                              className="w-7 h-7 flex items-center justify-center rounded-md text-[#D25E38] hover:bg-[#D25E38] hover:text-white transition cursor-pointer"
                            >
                              <FaPlus size={10} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => sepeteEkle(yemek, e)}
                            className="bg-[#D25E38] text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#b84e2c] transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <FaCartPlus size={13} /> Sepete Ekle
                          </button>
                        )
                      ) : (
                        <Link
                          href={`/urunler/${yemek.id}`}
                          className="text-[#D25E38] bg-[#FDF1ED] px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#D25E38]/15 transition"
                        >
                          İncele
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}