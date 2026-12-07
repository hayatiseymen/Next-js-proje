"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaHeart,
  FaArrowLeft,
  FaCartPlus,
  FaStar,
  FaUsers,
  FaClock,
  FaFire,
  FaMinus,
  FaPlus,
} from "react-icons/fa6";
import {
  favorileriGetir,
  favoriSilDB,
  sepeteEkleDB,
  sepetHaritasiGetir,
  sepetAdetGuncelleDB,
  fiyatHesapla,
} from "@/lib/userData";

export default function FavorilerSayfasi() {
  const [favoriler, setFavoriler] = useState([]);
  const [sepetMap, setSepetMap] = useState({});
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    async function yukle() {
      const [veri, harita] = await Promise.all([
        favorileriGetir(),
        sepetHaritasiGetir(),
      ]);
      setFavoriler(veri);
      setSepetMap(harita);
      setYukleniyor(false);
    }
    yukle();

    const sepetDinle = async () => {
      const harita = await sepetHaritasiGetir();
      setSepetMap(harita);
    };
    window.addEventListener("gusto:cart-updated", sepetDinle);
    return () => window.removeEventListener("gusto:cart-updated", sepetDinle);
  }, []);

  const favoriSil = async (yemek) => {
    const sonuc = await favoriSilDB(yemek.id);
    if (sonuc.ok) {
      setFavoriler((prev) => prev.filter((item) => item.id !== yemek.id));
      toast(`${yemek.isim} favorilerden çıkarıldı.`, { icon: "💔" });
    } else {
      toast.error("Favori kaldırılırken bir hata oluştu.");
    }
  };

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

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FaStar
          key={i}
          className={i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"}
        />
      );
    }
    return stars;
  };

  return (
    <div className="bg-[#f8fafc] py-8 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-3xl font-black text-gray-800 flex items-center gap-3">
              <FaHeart className="text-[#D25E38]" /> Favoriler
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {favoriler.length} kayıtlı lezzet
            </p>
          </div>
          <Link
            href="/urunler"
            className="text-sm font-bold text-[#D25E38] hover:underline flex items-center gap-2"
          >
            <FaArrowLeft /> Keşfet&apos;e Dön
          </Link>
        </div>

        {yukleniyor ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-[#D25E38]/20 border-t-[#D25E38] rounded-full animate-spin" />
          </div>
        ) : favoriler.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm flex flex-col items-center">
            <div className="w-16 h-16 bg-[#FDF1ED] text-[#D25E38] rounded-2xl flex items-center justify-center mb-4">
              <FaHeart size={26} />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Henüz favori lezzetiniz yok
            </h2>
            <p className="text-sm text-gray-500 max-w-sm mb-6">
              Beğendiğiniz tariflerin üzerindeki kalp ikonuna dokunarak burada kolayca
              saklayabilirsiniz.
            </p>
            <Link
              href="/urunler"
              className="inline-block bg-[#D25E38] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#b84e2c] transition shadow-md"
            >
              Lezzetleri Keşfet
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {favoriler.map((yemek) => {
              const sepetKaydi = sepetMap[yemek.id];

              return (
                <div
                  key={yemek.id}
                  className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col group"
                >
                  <div className="h-48 relative overflow-hidden">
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
                    <button
                      onClick={() => favoriSil(yemek)}
                      className="absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow text-red-500 hover:bg-red-50 transition z-10 cursor-pointer"
                      title="Favorilerden Çıkar"
                    >
                      <FaHeart size={14} />
                    </button>
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800 mb-1 leading-tight line-clamp-1">
                        {yemek.isim}
                      </h3>

                      <div className="flex items-center gap-1 text-[10px] mb-3">
                        {renderStars(yemek.rating)}{" "}
                        <span className="text-gray-400 ml-1">
                          {yemek.rating} ({yemek.review_count})
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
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

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50 gap-2">
                      <span className="font-extrabold text-lg text-[#D25E38] shrink-0">
                        {fiyatHesapla(yemek.id)} ₺
                      </span>

                      {sepetKaydi ? (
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
                          className="bg-[#D25E38] text-white px-3.5 py-2 rounded-lg text-xs font-bold hover:bg-[#b84e2c] transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <FaCartPlus size={13} /> Sepete Ekle
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}