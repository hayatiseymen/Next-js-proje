"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FaReceipt, FaArrowLeft, FaClock } from "react-icons/fa6";
import { siparisleriGetir } from "@/lib/userData";

export default function SiparislerimSayfasi() {
  const [siparisler, setSiparisler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    async function yukle() {
      const veri = await siparisleriGetir();
      setSiparisler(veri);
      setYukleniyor(false);
    }
    yukle();
  }, []);

  const tarihFormatla = (tarih) => {
    if (!tarih) return "";
    return new Date(tarih).toLocaleString("tr-TR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-[#f8fafc] py-8 font-sans">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-end justify-between mb-8 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-3xl font-black text-gray-800 flex items-center gap-3">
              <FaReceipt className="text-[#D25E38]" /> Siparişlerim
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {siparisler.length} sipariş kaydı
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
        ) : siparisler.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm flex flex-col items-center">
            <div className="w-16 h-16 bg-[#FDF1ED] text-[#D25E38] rounded-2xl flex items-center justify-center mb-4">
              <FaReceipt size={26} />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Henüz siparişiniz bulunmuyor
            </h2>
            <p className="text-sm text-gray-500 max-w-sm mb-6">
              Lezzetli yemeklerimizi keşfedip ilk siparişinizi oluşturduğunuzda burada takip
              edebilirsiniz.
            </p>
            <Link
              href="/urunler"
              className="inline-block bg-[#D25E38] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#b84e2c] transition shadow-md"
            >
              Lezzetleri Keşfet
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {siparisler.map((siparis) => {
              const urunler = Array.isArray(siparis.urunler) ? siparis.urunler : [];
              return (
                <div
                  key={siparis.id}
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-gray-50/70 border-b border-gray-100">
                    <div>
                      <p className="text-sm font-extrabold text-gray-800">
                        Sipariş #{siparis.id}
                      </p>
                      <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                        <FaClock className="text-gray-400" /> {tarihFormatla(siparis.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="bg-green-50 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full border border-green-100">
                        {siparis.durum || "Sipariş Alındı"}
                      </span>
                      <span className="text-lg font-black text-[#D25E38]">
                        {siparis.toplam_tutar} ₺
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-gray-100 px-6">
                    {urunler.map((urun, idx) => (
                      <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          {urun.image && (
                            <img
                              src={urun.image}
                              alt={urun.isim}
                              className="w-14 h-14 object-cover rounded-xl shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <Link
                              href={`/urunler/${urun.product_id}`}
                              className="font-bold text-gray-800 hover:text-[#D25E38] transition truncate block"
                            >
                              {urun.isim}
                            </Link>
                            <p className="text-xs text-gray-500">
                              {urun.adet} adet × {urun.birim_fiyat} ₺
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-gray-800 shrink-0">
                          {urun.toplam_fiyat} ₺
                        </span>
                      </div>
                    ))}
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