"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaHeart,
  FaArrowLeft,
  FaTrash,
  FaCartPlus,
  FaStar,
  FaUsers,
  FaClock,
  FaFire,
} from "react-icons/fa6";
import {
  favorileriGetir,
  favoriSilDB,
  sepeteEkleDB,
  fiyatHesapla,
} from "@/lib/userData";

export default function FavorilerSayfasi() {
  const [favoriler, setFavoriler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    async function yukle() {
      const veri = await favorileriGetir();
      setFavoriler(veri);
      setYukleniyor(false);
    }
    yukle();
  }, []);

  const favoriSil = async (yemek) => {
    const sonuc = await favoriSilDB(yemek.id);
    if (sonuc.ok) {
      setFavoriler((prev) => prev.filter((item) => item.id !== yemek.id));
      toast(`${yemek.isim} favorilerden kaldırıldı.`, { icon: "💔" });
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
      toast.success(sonuc.message);
    } else {
      toast.error(sonuc.message);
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
        <div className="flex items-center justify-between mb-8 border-b pb-4">
          <h1 className="text-3xl font-black text-gray-800 flex items-center gap-3">
            <FaHeart className="text-red-500" /> Favori Lezzetlerim
          </h1>
          <Link
            href="/urunler"
            className="text-sm font-bold text-orange-600 hover:underline flex items-center gap-2"
          >
            <FaArrowLeft /> Alışverişe Devam Et
          </Link>
        </div>

        {yukleniyor ? (
          <div className="text-center py-12 text-gray-500 font-medium">Yükleniyor...</div>
        ) : favoriler.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
            <p className="text-xl text-gray-500 font-medium mb-4">
              Favori listeniz henüz boş.
            </p>
            <Link
              href="/urunler"
              className="inline-block bg-orange-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-700 transition shadow-md"
            >
              Menüyü Keşfet
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {favoriler.map((yemek) => (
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
                    className="absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow text-red-500 hover:text-red-700 transition z-10 cursor-pointer"
                    title="Favorilerden Kaldır"
                  >
                    <FaTrash size={14} />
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
                        <FaUsers className="text-orange-400" /> {yemek.servings} Kişilik
                      </span>
                      <span className="flex items-center gap-1">
                        <FaClock className="text-gray-400" />{" "}
                        {(yemek.prep_time_minutes || 0) + (yemek.cook_time_minutes || 0)} dk
                      </span>
                      <span className="flex items-center gap-1">
                        <FaFire className="text-red-400" /> {yemek.calories_per_serving} cal
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                    <span className="font-extrabold text-lg text-gray-800">
                      {fiyatHesapla(yemek.id)} ₺
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => sepeteEkle(yemek, e)}
                        className="bg-orange-600 text-white p-2 rounded-lg hover:bg-orange-700 transition cursor-pointer"
                        title="Sepete Ekle"
                      >
                        <FaCartPlus size={14} />
                      </button>
                      <Link
                        href={`/urunler/${yemek.id}`}
                        className="text-orange-600 bg-orange-50 px-4 py-2 rounded-lg text-xs font-bold hover:bg-orange-100 transition"
                      >
                        İncele
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}