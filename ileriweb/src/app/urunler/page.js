"use client";
import { useState, useEffect, useMemo, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaStar,
  FaHeart,
  FaCartPlus,
  FaFilter,
  FaUsers,
  FaClock,
  FaFire,
  FaXmark,
} from "react-icons/fa6";
import { useSearchParams } from "next/navigation";
import {
  sepeteEkleDB,
  favoriToggleDB,
  favoriIdleriniGetir,
  fiyatHesapla,
} from "@/lib/userData";

const SURE_ARALIKLARI = [
  { id: "0-15", label: "0 - 15 dk", min: 0, max: 15 },
  { id: "16-30", label: "16 - 30 dk", min: 16, max: 30 },
  { id: "31+", label: "31+ dk", min: 31, max: Infinity },
];

const KALORI_ARALIKLARI = [
  { id: "0-250", label: "250 cal ve altı", min: 0, max: 250 },
  { id: "251-400", label: "251 - 400 cal", min: 251, max: 400 },
  { id: "401+", label: "401+ cal", min: 401, max: Infinity },
];

const FIYAT_ARALIKLARI = [
  { id: "0-110", label: "110 ₺ ve altı", min: 0, max: 110 },
  { id: "111-140", label: "111 - 140 ₺", min: 111, max: 140 },
  { id: "141+", label: "141 ₺ ve üzeri", min: 141, max: Infinity },
];

const BOS_FILTRELER = {
  zorluk: [],
  mutfak: [],
  kisi: [],
  ogun: [],
  hazirlik: [],
  pisirme: [],
  kalori: [],
  fiyat: [],
};

function UrunlerIcerik() {
  const [tumYemekler, setTumYemekler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [user, setUser] = useState(null);
  const [favoriIdler, setFavoriIdler] = useState([]);
  const [seciliFiltreler, setSeciliFiltreler] = useState(BOS_FILTRELER);
  const [aktifFiltreler, setAktifFiltreler] = useState(BOS_FILTRELER);
  const [siralama, setSiralama] = useState("varsayilan");
  const [mobilFiltreAcik, setMobilFiltreAcik] = useState(false);

  const searchParams = useSearchParams();
  const aramaKelimesi = searchParams.get("q")?.toLowerCase() || "";
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    async function veriCek() {
      const { data } = await supabase.from("product2").select("*");
      if (data) setTumYemekler(data);
      setYukleniyor(false);
    }

    async function oturumVeFavoriKontrol() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const aktifKullanici = session?.user || null;
      setUser(aktifKullanici);
      if (aktifKullanici) {
        const idler = await favoriIdleriniGetir();
        setFavoriIdler(idler);
      } else {
        setFavoriIdler([]);
      }
    }

    veriCek();
    oturumVeFavoriKontrol();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const aktifKullanici = session?.user || null;
      setUser(aktifKullanici);
      if (aktifKullanici) {
        const idler = await favoriIdleriniGetir();
        setFavoriIdler(idler);
      } else {
        setFavoriIdler([]);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const secenekler = useMemo(() => {
    const zorluklar = [...new Set(tumYemekler.map((y) => y.difficulty).filter(Boolean))];
    const mutfaklar = [...new Set(tumYemekler.map((y) => y.cuisine).filter(Boolean))].sort();
    const kisiler = [...new Set(tumYemekler.map((y) => y.servings).filter((v) => v != null))].sort(
      (a, b) => a - b
    );
    const ogunler = [
      ...new Set(
        tumYemekler.flatMap((y) => (Array.isArray(y.meal_type) ? y.meal_type : []))
      ),
    ].sort();

    return { zorluklar, mutfaklar, kisiler, ogunler };
  }, [tumYemekler]);

  const filtreDegistir = (kategori, deger) => {
    setSeciliFiltreler((prev) => {
      const mevcut = prev[kategori];
      const yeniListe = mevcut.includes(deger)
        ? mevcut.filter((item) => item !== deger)
        : [...mevcut, deger];
      return { ...prev, [kategori]: yeniListe };
    });
  };

  const filtreleriUygula = () => {
    setAktifFiltreler(seciliFiltreler);
    setMobilFiltreAcik(false);
  };

  const filtreleriTemizle = () => {
    setSeciliFiltreler(BOS_FILTRELER);
    setAktifFiltreler(BOS_FILTRELER);
    setSiralama("varsayilan");
  };

  const aktifFiltreSayisi = Object.values(aktifFiltreler).reduce(
    (toplam, liste) => toplam + liste.length,
    0
  );

  const uygulanmamisDegisiklikVar =
    JSON.stringify(seciliFiltreler) !== JSON.stringify(aktifFiltreler);

  const aralikUygunMu = (deger, seciliIdler, aralikListesi) => {
    if (seciliIdler.length === 0) return true;
    const sayi = Number(deger) || 0;
    return seciliIdler.some((id) => {
      const aralik = aralikListesi.find((a) => a.id === id);
      return aralik && sayi >= aralik.min && sayi <= aralik.max;
    });
  };

  const gosterilenYemekler = useMemo(() => {
    const filtrelenmis = tumYemekler.filter((yemek) => {
      if (aramaKelimesi && !(yemek.isim || "").toLowerCase().includes(aramaKelimesi)) {
        return false;
      }
      if (aktifFiltreler.zorluk.length > 0 && !aktifFiltreler.zorluk.includes(yemek.difficulty)) {
        return false;
      }
      if (aktifFiltreler.mutfak.length > 0 && !aktifFiltreler.mutfak.includes(yemek.cuisine)) {
        return false;
      }
      if (aktifFiltreler.kisi.length > 0 && !aktifFiltreler.kisi.includes(yemek.servings)) {
        return false;
      }
      if (aktifFiltreler.ogun.length > 0) {
        const yemekOgunleri = Array.isArray(yemek.meal_type) ? yemek.meal_type : [];
        const eslesti = aktifFiltreler.ogun.some((o) => yemekOgunleri.includes(o));
        if (!eslesti) return false;
      }
      if (!aralikUygunMu(yemek.prep_time_minutes, aktifFiltreler.hazirlik, SURE_ARALIKLARI)) {
        return false;
      }
      if (!aralikUygunMu(yemek.cook_time_minutes, aktifFiltreler.pisirme, SURE_ARALIKLARI)) {
        return false;
      }
      if (!aralikUygunMu(yemek.calories_per_serving, aktifFiltreler.kalori, KALORI_ARALIKLARI)) {
        return false;
      }
      if (!aralikUygunMu(fiyatHesapla(yemek.id), aktifFiltreler.fiyat, FIYAT_ARALIKLARI)) {
        return false;
      }
      return true;
    });

    const sirali = [...filtrelenmis];
    switch (siralama) {
      case "isim-asc":
        sirali.sort((a, b) => (a.isim || "").localeCompare(b.isim || "", "tr"));
        break;
      case "isim-desc":
        sirali.sort((a, b) => (b.isim || "").localeCompare(a.isim || "", "tr"));
        break;
      case "puan-desc":
        sirali.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case "puan-asc":
        sirali.sort((a, b) => (a.rating || 0) - (b.rating || 0));
        break;
      case "fiyat-asc":
        sirali.sort((a, b) => fiyatHesapla(a.id) - fiyatHesapla(b.id));
        break;
      case "fiyat-desc":
        sirali.sort((a, b) => fiyatHesapla(b.id) - fiyatHesapla(a.id));
        break;
      case "hazirlik-asc":
        sirali.sort((a, b) => (a.prep_time_minutes || 0) - (b.prep_time_minutes || 0));
        break;
      case "pisirme-asc":
        sirali.sort((a, b) => (a.cook_time_minutes || 0) - (b.cook_time_minutes || 0));
        break;
      case "kalori-asc":
        sirali.sort((a, b) => (a.calories_per_serving || 0) - (b.calories_per_serving || 0));
        break;
      case "kalori-desc":
        sirali.sort((a, b) => (b.calories_per_serving || 0) - (a.calories_per_serving || 0));
        break;
      default:
        break;
    }

    return sirali;
  }, [tumYemekler, aramaKelimesi, aktifFiltreler, siralama]);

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

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FaStar key={i} className={i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"} />
      );
    }
    return stars;
  };

  const chipClass = (secili) =>
    `px-3 py-1.5 rounded-lg text-xs font-medium transition border cursor-pointer ${
      secili
        ? "bg-orange-600 text-white border-orange-600 shadow-xs"
        : "bg-gray-50 text-gray-600 border-gray-200 hover:border-orange-300 hover:text-orange-600"
    }`;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            {aramaKelimesi ? `"${aramaKelimesi}" Sonuçları` : "Tüm Menü"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {gosterilenYemekler.length} ürün gösteriliyor
            {aktifFiltreSayisi > 0 && ` (${aktifFiltreSayisi} filtre aktif)`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobilFiltreAcik((prev) => !prev)}
            className="lg:hidden flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold shadow-xs hover:border-orange-400 transition"
          >
            <FaFilter className="text-orange-600" />
            Filtrele
            {aktifFiltreSayisi > 0 && (
              <span className="bg-orange-600 text-white text-[11px] px-1.5 py-0.5 rounded-full">
                {aktifFiltreSayisi}
              </span>
            )}
          </button>

          <select
            value={siralama}
            onChange={(e) => setSiralama(e.target.value)}
            className="bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-xs cursor-pointer"
          >
            <option value="varsayilan">Sıralama: Varsayılan</option>
            <option value="isim-asc">İsim: A → Z</option>
            <option value="isim-desc">İsim: Z → A</option>
            <option value="puan-desc">Puan: Yüksek → Düşük</option>
            <option value="puan-asc">Puan: Düşük → Yüksek</option>
            <option value="fiyat-asc">Fiyat: Düşük → Yüksek</option>
            <option value="fiyat-desc">Fiyat: Yüksek → Düşük</option>
            <option value="hazirlik-asc">Hazırlık Süresi: Kısa → Uzun</option>
            <option value="pisirme-asc">Pişirme Süresi: Kısa → Uzun</option>
            <option value="kalori-asc">Kalori: Düşük → Yüksek</option>
            <option value="kalori-desc">Kalori: Yüksek → Düşük</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <aside
          className={`${
            mobilFiltreAcik ? "block" : "hidden"
          } lg:block w-full lg:w-72 shrink-0 bg-white border border-gray-100 rounded-2xl shadow-sm p-5 lg:sticky lg:top-24`}
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <FaFilter className="text-orange-600 text-sm" /> Filtreler
            </h2>
            <button
              onClick={() => setMobilFiltreAcik(false)}
              className="lg:hidden text-gray-400 hover:text-gray-600 p-1"
            >
              <FaXmark size={18} />
            </button>
          </div>

          <div className="space-y-5 max-h-[65vh] overflow-y-auto pr-1">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Zorluk
              </h3>
              <div className="flex flex-wrap gap-2">
                {secenekler.zorluklar.map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => filtreDegistir("zorluk", z)}
                    className={chipClass(seciliFiltreler.zorluk.includes(z))}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Kişi Sayısı
              </h3>
              <div className="flex flex-wrap gap-2">
                {secenekler.kisiler.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => filtreDegistir("kisi", k)}
                    className={chipClass(seciliFiltreler.kisi.includes(k))}
                  >
                    {k} Kişilik
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Öğün
              </h3>
              <div className="flex flex-wrap gap-2">
                {secenekler.ogunler.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => filtreDegistir("ogun", o)}
                    className={chipClass(seciliFiltreler.ogun.includes(o))}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Mutfak
              </h3>
              <div className="flex flex-wrap gap-2">
                {secenekler.mutfaklar.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => filtreDegistir("mutfak", m)}
                    className={chipClass(seciliFiltreler.mutfak.includes(m))}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Hazırlık Süresi
              </h3>
              <div className="flex flex-wrap gap-2">
                {SURE_ARALIKLARI.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => filtreDegistir("hazirlik", s.id)}
                    className={chipClass(seciliFiltreler.hazirlik.includes(s.id))}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Pişirme Süresi
              </h3>
              <div className="flex flex-wrap gap-2">
                {SURE_ARALIKLARI.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => filtreDegistir("pisirme", s.id)}
                    className={chipClass(seciliFiltreler.pisirme.includes(s.id))}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Kalori
              </h3>
              <div className="flex flex-wrap gap-2">
                {KALORI_ARALIKLARI.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => filtreDegistir("kalori", k.id)}
                    className={chipClass(seciliFiltreler.kalori.includes(k.id))}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Fiyat
              </h3>
              <div className="flex flex-wrap gap-2">
                {FIYAT_ARALIKLARI.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => filtreDegistir("fiyat", f.id)}
                    className={chipClass(seciliFiltreler.fiyat.includes(f.id))}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={filtreleriTemizle}
              className="py-2.5 px-3 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
            >
              Temizle
            </button>
            <button
              type="button"
              onClick={filtreleriUygula}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold text-white transition shadow-sm cursor-pointer ${
                uygulanmamisDegisiklikVar
                  ? "bg-orange-600 hover:bg-orange-700 ring-2 ring-orange-300"
                  : "bg-orange-500 hover:bg-orange-600"
              }`}
            >
              Filtrele
            </button>
          </div>
        </aside>

        <div className="flex-1 w-full">
          {yukleniyor ? (
            <div className="text-center py-16 font-medium text-gray-500">Yükleniyor...</div>
          ) : gosterilenYemekler.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
              <p className="text-lg font-bold text-gray-700 mb-2">
                Seçtiğiniz filtrelere uygun yemek bulunamadı.
              </p>
              <p className="text-sm text-gray-500 mb-6">
                Farklı filtre seçenekleri deneyebilir veya filtreleri sıfırlayabilirsiniz.
              </p>
              <button
                onClick={filtreleriTemizle}
                className="bg-orange-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-orange-700 transition shadow-sm"
              >
                Filtreleri Temizle
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {gosterilenYemekler.map((yemek) => {
                const favorideMi = favoriIdler.includes(yemek.id);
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
                          {user && (
                            <button
                              onClick={(e) => sepeteEkle(yemek, e)}
                              className="bg-orange-600 text-white p-2 rounded-lg hover:bg-orange-700 transition cursor-pointer"
                              title="Sepete Ekle"
                            >
                              <FaCartPlus size={14} />
                            </button>
                          )}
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
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function UrunlerSayfasi() {
  return (
    <div className="bg-[#f8fafc] py-8 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-center py-10">Yükleniyor...</div>}>
          <UrunlerIcerik />
        </Suspense>
      </div>
    </div>
  );
}