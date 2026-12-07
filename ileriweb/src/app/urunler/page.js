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
  FaMinus,
  FaPlus,
} from "react-icons/fa6";
import { useSearchParams } from "next/navigation";
import {
  sepeteEkleDB,
  sepetHaritasiGetir,
  sepetAdetGuncelleDB,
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
  { id: "0-250", label: "250 kcal ve altı", min: 0, max: 250 },
  { id: "251-400", label: "251 - 400 kcal", min: 251, max: 400 },
  { id: "401+", label: "401+ kcal", min: 401, max: Infinity },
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
  const [sepetMap, setSepetMap] = useState({});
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

  const secenekler = useMemo(() => {
    const zorluklar = [
      ...new Set(tumYemekler.map((y) => y.difficulty).filter(Boolean)),
    ];
    const mutfaklar = [
      ...new Set(tumYemekler.map((y) => y.cuisine).filter(Boolean)),
    ].sort();
    const kisiler = [
      ...new Set(tumYemekler.map((y) => y.servings).filter((v) => v != null)),
    ].sort((a, b) => a - b);
    const ogunler = [
      ...new Set(
        tumYemekler.flatMap((y) =>
          Array.isArray(y.meal_type) ? y.meal_type : [],
        ),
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
    0,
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
      if (
        aramaKelimesi &&
        !(yemek.isim || "").toLowerCase().includes(aramaKelimesi)
      ) {
        return false;
      }
      if (
        aktifFiltreler.zorluk.length > 0 &&
        !aktifFiltreler.zorluk.includes(yemek.difficulty)
      ) {
        return false;
      }
      if (
        aktifFiltreler.mutfak.length > 0 &&
        !aktifFiltreler.mutfak.includes(yemek.cuisine)
      ) {
        return false;
      }
      if (
        aktifFiltreler.kisi.length > 0 &&
        !aktifFiltreler.kisi.includes(yemek.servings)
      ) {
        return false;
      }
      if (aktifFiltreler.ogun.length > 0) {
        const yemekOgunleri = Array.isArray(yemek.meal_type)
          ? yemek.meal_type
          : [];
        const eslesti = aktifFiltreler.ogun.some((o) =>
          yemekOgunleri.includes(o),
        );
        if (!eslesti) return false;
      }
      if (
        !aralikUygunMu(
          yemek.prep_time_minutes,
          aktifFiltreler.hazirlik,
          SURE_ARALIKLARI,
        )
      ) {
        return false;
      }
      if (
        !aralikUygunMu(
          yemek.cook_time_minutes,
          aktifFiltreler.pisirme,
          SURE_ARALIKLARI,
        )
      ) {
        return false;
      }
      if (
        !aralikUygunMu(
          yemek.calories_per_serving,
          aktifFiltreler.kalori,
          KALORI_ARALIKLARI,
        )
      ) {
        return false;
      }
      if (
        !aralikUygunMu(
          fiyatHesapla(yemek.id),
          aktifFiltreler.fiyat,
          FIYAT_ARALIKLARI,
        )
      ) {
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
        sirali.sort(
          (a, b) => (a.prep_time_minutes || 0) - (b.prep_time_minutes || 0),
        );
        break;
      case "pisirme-asc":
        sirali.sort(
          (a, b) => (a.cook_time_minutes || 0) - (b.cook_time_minutes || 0),
        );
        break;
      case "kalori-asc":
        sirali.sort(
          (a, b) =>
            (a.calories_per_serving || 0) - (b.calories_per_serving || 0),
        );
        break;
      case "kalori-desc":
        sirali.sort(
          (a, b) =>
            (b.calories_per_serving || 0) - (a.calories_per_serving || 0),
        );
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

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FaStar
          key={i}
          className={
            i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"
          }
        />,
      );
    }
    return stars;
  };

  const chipClass = (secili) =>
    `px-3 py-1.5 rounded-lg text-xs font-medium transition border cursor-pointer ${
      secili
        ? "bg-[#D25E38] text-white border-[#D25E38] shadow-xs"
        : "bg-gray-50 text-gray-600 border-gray-200 hover:border-[#D25E38]/50 hover:text-[#D25E38]"
    }`;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            {aramaKelimesi ? `"${aramaKelimesi}" Sonuçları` : "Keşfet"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {gosterilenYemekler.length} lezzet listeleniyor
            {aktifFiltreSayisi > 0 && ` (${aktifFiltreSayisi} filtre aktif)`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobilFiltreAcik((prev) => !prev)}
            className="lg:hidden flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold shadow-xs hover:border-[#D25E38] transition cursor-pointer"
          >
            <FaFilter className="text-[#D25E38]" />
            Filtrele
            {aktifFiltreSayisi > 0 && (
              <span className="bg-[#D25E38] text-white text-[11px] px-1.5 py-0.5 rounded-full">
                {aktifFiltreSayisi}
              </span>
            )}
          </button>

          <select
            value={siralama}
            onChange={(e) => setSiralama(e.target.value)}
            className="bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#D25E38] shadow-xs cursor-pointer"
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
              <FaFilter className="text-[#D25E38] text-sm" /> Filtreler
            </h2>
            <button
              onClick={() => setMobilFiltreAcik(false)}
              className="lg:hidden text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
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
                    className={chipClass(
                      seciliFiltreler.hazirlik.includes(s.id),
                    )}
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
                    className={chipClass(
                      seciliFiltreler.pisirme.includes(s.id),
                    )}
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
                  ? "bg-[#D25E38] hover:bg-[#b84e2c] ring-2 ring-[#D25E38]/35"
                  : "bg-[#D25E38] hover:bg-[#b84e2c]"
              }`}
            >
              Filtrele
            </button>
          </div>
        </aside>

        <div className="flex-1 w-full">
          {yukleniyor ? (
            <div className="min-h-[40vh] flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-[#D25E38]/20 border-t-[#D25E38] rounded-full animate-spin" />
            </div>
          ) : gosterilenYemekler.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
              <p className="text-lg font-bold text-gray-700 mb-2">
                Seçtiğiniz filtrelere uygun lezzet bulunamadı.
              </p>
              <p className="text-sm text-gray-500 mb-6">
                Farklı filtre seçenekleri deneyebilir veya filtreleri
                sıfırlayabilirsiniz.
              </p>
              <button
                onClick={filtreleriTemizle}
                className="bg-[#D25E38] text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-[#b84e2c] transition shadow-sm cursor-pointer"
              >
                Filtreleri Temizle
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {gosterilenYemekler.map((yemek) => {
                const favorideMi = favoriIdler.includes(yemek.id);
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
                      {user && (
                        <button
                          onClick={(e) => favoriDegistir(yemek, e)}
                          className={`absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow transition z-10 cursor-pointer ${
                            favorideMi
                              ? "text-red-500"
                              : "text-gray-400 hover:text-red-500"
                          }`}
                          title={
                            favorideMi
                              ? "Favorilerden Çıkar"
                              : "Favorilere Ekle"
                          }
                        >
                          <FaHeart size={14} />
                        </button>
                      )}
                    </div>

                    <div className="p-5 flex flex-col flex-1 justify-between">
                      <div>
                        <Link href={`/urunler/${yemek.id}`}>
                          <h3 className="text-lg font-bold text-gray-800 hover:text-[#D25E38] transition mb-1 leading-tight line-clamp-1">
                            {yemek.isim}
                          </h3>
                        </Link>

                        <div className="flex items-center gap-1 text-[10px] mb-3">
                          {renderStars(yemek.rating)}{" "}
                          <span className="text-gray-400 ml-1">
                            {yemek.rating} ({yemek.review_count})
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <FaUsers className="text-[#D25E38]" />{" "}
                            {yemek.servings} Kişilik
                          </span>
                          <span className="flex items-center gap-1">
                            <FaClock className="text-gray-400" />{" "}
                            {(yemek.prep_time_minutes || 0) +
                              (yemek.cook_time_minutes || 0)}{" "}
                            dk
                          </span>
                          <span className="flex items-center gap-1">
                            <FaFire className="text-red-400" />{" "}
                            {yemek.calories_per_serving} kcal
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50 gap-2">
                        <span className="font-extrabold text-lg text-[#D25E38] shrink-0">
                          {fiyatHesapla(yemek.id)} ₺
                        </span>

                        {user ? (
                          sepetKaydi ? (
                            <div className="flex items-center bg-[#FDF1ED] border border-[#D25E38]/25 rounded-lg p-0.5">
                              <button
                                type="button"
                                onClick={(e) =>
                                  adetDegistir(yemek, sepetKaydi.adet - 1, e)
                                }
                                className="w-7 h-7 flex items-center justify-center rounded-md text-[#D25E38] hover:bg-[#D25E38] hover:text-white transition cursor-pointer"
                              >
                                <FaMinus size={10} />
                              </button>
                              <span className="w-6 text-center text-xs font-bold text-[#D25E38]">
                                {sepetKaydi.adet}
                              </span>
                              <button
                                type="button"
                                onClick={(e) =>
                                  adetDegistir(yemek, sepetKaydi.adet + 1, e)
                                }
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
                          )
                        ) : (
                          <Link
                            href={`/urunler/${yemek.id}`}
                            className="text-[#D25E38] bg-[#FDF1ED] px-3.5 py-2 rounded-lg text-xs font-bold hover:bg-[#D25E38]/15 transition"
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
        <Suspense
          fallback={
            <div className="min-h-[40vh] flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-[#D25E38]/20 border-t-[#D25E38] rounded-full animate-spin" />
            </div>
          }
        >
          <UrunlerIcerik />
        </Suspense>
      </div>
    </div>
  );
}
