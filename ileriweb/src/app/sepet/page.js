"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaTrash,
  FaArrowLeft,
  FaBagShopping,
  FaCircleCheck,
  FaMinus,
  FaPlus,
} from "react-icons/fa6";
import {
  sepetiGetir,
  sepetAdetGuncelleDB,
  sepettenSilDB,
  siparisTamamlaDB,
} from "@/lib/userData";

export default function SepetSayfasi() {
  const [sepet, setSepet] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [islemde, setIslemde] = useState(false);
  const [siparisOnaylandi, setSiparisOnaylandi] = useState(false);

  useEffect(() => {
    async function yukle() {
      const veri = await sepetiGetir();
      setSepet(veri);
      setYukleniyor(false);
    }
    yukle();
  }, []);

  const adetDegistir = async (sepetId, yeniAdet) => {
    const sonuc = await sepetAdetGuncelleDB(sepetId, yeniAdet);
    if (!sonuc.ok) {
      toast.error("Adet güncellenemedi.");
      return;
    }

    if (yeniAdet <= 0) {
      setSepet((prev) => prev.filter((item) => item.sepet_id !== sepetId));
      toast("Ürün sepetten çıkarıldı.", { icon: "🗑️" });
    } else {
      setSepet((prev) =>
        prev.map((item) =>
          item.sepet_id === sepetId ? { ...item, adet: yeniAdet } : item
        )
      );
    }
  };

  const urunSil = async (yemek) => {
    const sonuc = await sepettenSilDB(yemek.sepet_id);
    if (sonuc.ok) {
      setSepet((prev) => prev.filter((item) => item.sepet_id !== yemek.sepet_id));
      toast(`${yemek.isim} sepetten çıkarıldı.`, { icon: "🗑️" });
    } else {
      toast.error("Ürün silinemedi.");
    }
  };

  const siparisiTamamla = async () => {
    if (islemde || sepet.length === 0) return;
    setIslemde(true);

    const sonuc = await siparisTamamlaDB(sepet);
    setIslemde(false);

    if (sonuc.ok) {
      setSepet([]);
      setSiparisOnaylandi(true);
      toast.success("Siparişiniz başarıyla oluşturuldu!");
    } else {
      toast.error(sonuc.message || "Sipariş tamamlanırken bir hata oluştu.");
    }
  };

  const toplamFiyat = sepet.reduce(
    (toplam, item) => toplam + item.birim_fiyat * item.adet,
    0
  );
  const toplamAdet = sepet.reduce((toplam, item) => toplam + item.adet, 0);

  return (
    <div className="bg-[#f8fafc] py-8 font-sans">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-end justify-between mb-8 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-3xl font-black text-gray-800 flex items-center gap-3">
              <FaBagShopping className="text-[#D25E38]" /> Sepet
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {sepet.length} çeşit ürün
            </p>
          </div>
          <Link
            href="/urunler"
            className="text-sm font-bold text-[#D25E38] hover:underline flex items-center gap-2"
          >
            <FaArrowLeft /> Alışverişe Devam Et
          </Link>
        </div>

        {yukleniyor ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-[#D25E38]/20 border-t-[#D25E38] rounded-full animate-spin" />
          </div>
        ) : siparisOnaylandi ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm flex flex-col items-center">
            <FaCircleCheck className="text-green-500 text-7xl mb-6" />
            <h2 className="text-3xl font-black text-gray-800 mb-4">Siparişiniz Alındı!</h2>
            <p className="text-lg text-gray-500 font-medium mb-8 max-w-md">
              Lezzet dolu siparişiniz hazırlanmak üzere mutfağa iletildi. Bizi tercih ettiğiniz
              için teşekkür ederiz.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/siparislerim"
                className="inline-block bg-gray-100 text-gray-800 px-8 py-4 rounded-xl font-bold hover:bg-gray-200 transition"
              >
                Siparişlerimi Gör
              </Link>
              <Link
                href="/urunler"
                className="inline-block bg-[#D25E38] text-white px-10 py-4 rounded-xl font-bold hover:bg-[#b84e2c] transition shadow-md"
              >
                Lezzetleri Keşfet
              </Link>
            </div>
          </div>
        ) : sepet.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm flex flex-col items-center">
            <div className="w-16 h-16 bg-[#FDF1ED] text-[#D25E38] rounded-2xl flex items-center justify-center mb-4">
              <FaBagShopping size={26} />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Sepetiniz şu an boş
            </h2>
            <p className="text-sm text-gray-500 max-w-sm mb-6">
              Dünya mutfaklarından taze ve lezzetli yemekleri keşfedip hemen sepetinize
              ekleyebilirsiniz.
            </p>
            <Link
              href="/urunler"
              className="inline-block bg-[#D25E38] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#b84e2c] transition shadow-md"
            >
              Lezzetleri Keşfet
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              {sepet.map((yemek) => (
                <div
                  key={yemek.sepet_id}
                  className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-4"
                >
                  <img
                    src={yemek.image}
                    alt={yemek.isim}
                    className="w-20 h-20 object-cover rounded-xl shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800 text-lg truncate">{yemek.isim}</h3>
                    <p className="text-gray-500 text-sm">{yemek.cuisine} Mutfağı</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-black text-[#D25E38] text-base">
                        {yemek.birim_fiyat * yemek.adet} ₺
                      </span>
                      {yemek.adet > 1 && (
                        <span className="text-xs text-gray-400">
                          ({yemek.birim_fiyat} ₺ / adet)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-[#FDF1ED] border border-[#D25E38]/20 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => adetDegistir(yemek.sepet_id, yemek.adet - 1)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-[#D25E38] hover:bg-[#D25E38] hover:text-white transition cursor-pointer"
                      title="Azalt"
                    >
                      <FaMinus size={12} />
                    </button>
                    <span className="w-6 text-center font-bold text-sm text-[#D25E38]">
                      {yemek.adet}
                    </span>
                    <button
                      type="button"
                      onClick={() => adetDegistir(yemek.sepet_id, yemek.adet + 1)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-[#D25E38] hover:bg-[#D25E38] hover:text-white transition cursor-pointer"
                      title="Artır"
                    >
                      <FaPlus size={12} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => urunSil(yemek)}
                    className="text-gray-400 hover:text-red-500 p-2 transition cursor-pointer"
                    title="Ürünü Sil"
                  >
                    <FaTrash size={17} />
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm h-fit">
              <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-3">
                Sipariş Özeti
              </h2>
              <div className="flex justify-between mb-2 text-gray-600 font-medium">
                <span>Ürün Adedi</span>
                <span>{toplamAdet} adet</span>
              </div>
              <div className="flex justify-between mb-2 text-gray-600 font-medium">
                <span>Ara Toplam</span>
                <span>{toplamFiyat} ₺</span>
              </div>
              <div className="flex justify-between mb-6 text-gray-600 font-medium">
                <span>Teslimat</span>
                <span className="text-green-600 font-bold">Ücretsiz</span>
              </div>
              <div className="flex justify-between mb-6 text-lg font-black text-gray-800 border-t pt-4">
                <span>Toplam</span>
                <span className="text-[#D25E38]">{toplamFiyat} ₺</span>
              </div>
              <button
                type="button"
                onClick={siparisiTamamla}
                disabled={islemde}
                className="w-full bg-[#D25E38] text-white py-3.5 rounded-xl font-bold hover:bg-[#b84e2c] transition shadow-md disabled:opacity-60 cursor-pointer"
              >
                {islemde ? "Sipariş Oluşturuluyor..." : "Siparişi Tamamla"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}