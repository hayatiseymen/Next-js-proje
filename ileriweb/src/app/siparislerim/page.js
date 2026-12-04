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
    <div className="min-h-screen bg-[#f8fafc] py-8 font-sans">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8 border-b pb-4">
          <h1 className="text-3xl font-black text-gray-800 flex items-center gap-3">
            <FaReceipt className="text-orange-600" /> Siparişlerim
          </h1>
          <Link href="/urunler" className="text-sm font-bold text-orange-600 hover:underline flex items-center gap-2">
            <FaArrowLeft /> Menüye Dön
          </Link>
        </div>

        {yukleniyor ? (
          <div className="text-center py-12 text-gray-500 font-medium">Siparişleriniz yükleniyor...</div>
        ) : siparisler.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
            <p className="text-xl text-gray-500 font-medium mb-4">Henüz tamamlanmış bir siparişiniz bulunmuyor.</p>
            <Link href="/urunler" className="inline-block bg-orange-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-700 transition shadow-md">
              Menüyü Keşfet
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {siparisler.map((siparis) => {
              const urunler = Array.isArray(siparis.urunler) ? siparis.urunler : [];
              return (
                <div key={siparis.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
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
                      <span className="text-lg font-black text-orange-600">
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
                              className="font-bold text-gray-800 hover:text-orange-600 transition truncate block"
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