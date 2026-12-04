"use client";
import Link from "next/link";
import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { sepetToplamAdetGetir, getKullaniciBilgi } from "@/lib/userData";
import {
  FaUtensils,
  FaMagnifyingGlass,
  FaHouse,
  FaBox,
  FaHeart,
  FaUserPlus,
  FaArrowRightToBracket,
  FaCartShopping,
  FaArrowRightFromBracket,
  FaUser,
  FaReceipt,
} from "react-icons/fa6";

export default function Navbar() {
  const [arama, setArama] = useState("");
  const [user, setUser] = useState(null);
  const [sepetSayisi, setSepetSayisi] = useState(0);
  const [profilAcik, setProfilAcik] = useState(false);
  const profilRef = useRef(null);
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    const sayaciGuncelle = async () => {
      const toplam = await sepetToplamAdetGetir();
      setSepetSayisi(toplam);
    };

    async function oturumKontrol() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const aktifKullanici = session?.user || null;
      setUser(aktifKullanici);
      if (aktifKullanici) {
        await sayaciGuncelle();
      } else {
        setSepetSayisi(0);
      }
    }

    oturumKontrol();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const aktifKullanici = session?.user || null;
      setUser(aktifKullanici);
      if (aktifKullanici) {
        sayaciGuncelle();
      } else {
        setSepetSayisi(0);
        setProfilAcik(false);
      }
    });

    window.addEventListener("gusto:cart-updated", sayaciGuncelle);
    window.addEventListener("focus", sayaciGuncelle);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("gusto:cart-updated", sayaciGuncelle);
      window.removeEventListener("focus", sayaciGuncelle);
    };
  }, [supabase]);

  // Menü dışına tıklanınca profil dropdown'ını kapat
  useEffect(() => {
    const disariTiklandi = (e) => {
      if (profilRef.current && !profilRef.current.contains(e.target)) {
        setProfilAcik(false);
      }
    };
    document.addEventListener("mousedown", disariTiklandi);
    return () => document.removeEventListener("mousedown", disariTiklandi);
  }, []);

  const cikisYap = async () => {
    setProfilAcik(false);
    await supabase.auth.signOut();
    setSepetSayisi(0);
    router.push("/");
    router.refresh();
  };

  const aramaYap = (e) => {
    e.preventDefault();
    if (arama.trim()) {
      router.push(`/urunler?q=${arama}`);
    } else {
      router.push(`/urunler`);
    }
  };

  const kullaniciBilgi = getKullaniciBilgi(user);

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center gap-2 text-orange-600 hover:opacity-80 transition">
            <FaUtensils className="text-2xl" />
            <span className="text-xl font-bold text-gray-800">GustoFood</span>
          </Link>

          <div className="flex-1 max-w-xs mx-8 hidden sm:block">
            <form onSubmit={aramaYap} className="relative flex items-center">
              <FaMagnifyingGlass className="absolute left-3 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Yemek ara..."
                value={arama}
                onChange={(e) => setArama(e.target.value)}
                className="w-full bg-gray-100 border-none text-gray-700 text-sm rounded-lg focus:ring-2 focus:ring-orange-500 outline-none block pl-9 pr-3 py-2 transition"
              />
            </form>
          </div>

          <div className="flex items-center gap-5">
            <Link href="/" className="flex flex-col items-center text-gray-500 hover:text-orange-600 transition">
              <FaHouse className="text-xl mb-1" />
              <span className="text-[10px] font-medium">Anasayfa</span>
            </Link>
            <Link href="/urunler" className="flex flex-col items-center text-gray-500 hover:text-orange-600 transition">
              <FaBox className="text-xl mb-1" />
              <span className="text-[10px] font-medium">Ürünler</span>
            </Link>

            {user ? (
              <>
                <Link href="/favoriler" className="flex flex-col items-center text-gray-500 hover:text-red-500 transition">
                  <FaHeart className="text-xl mb-1" />
                  <span className="text-[10px] font-medium">Favoriler</span>
                </Link>

                <Link href="/sepet" className="flex flex-col items-center text-gray-500 hover:text-orange-600 transition">
                  <div className="relative mb-1">
                    <FaCartShopping className="text-xl" />
                    {sepetSayisi > 0 && (
                      <span className="absolute -top-2 -right-3 bg-orange-600 text-white text-[9px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center border border-white">
                        {sepetSayisi}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium">Sepet</span>
                </Link>

                {/* PROFİL MENÜSÜ */}
                <div className="relative" ref={profilRef}>
                  <button
                    type="button"
                    onClick={() => setProfilAcik((prev) => !prev)}
                    className={`flex flex-col items-center transition cursor-pointer ${
                      profilAcik ? "text-orange-600" : "text-gray-500 hover:text-orange-600"
                    }`}
                  >
                    <FaUser className="text-xl mb-1" />
                    <span className="text-[10px] font-medium">Profil</span>
                  </button>

                  {profilAcik && (
                    <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-bold text-gray-800 truncate">
                          {kullaniciBilgi?.kullanici_adi}
                        </p>
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          {kullaniciBilgi?.kullanici_email}
                        </p>
                      </div>

                      <div className="py-1">
                        <Link
                          href="/siparislerim"
                          onClick={() => setProfilAcik(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition"
                        >
                          <FaReceipt className="text-orange-500" />
                          Siparişlerim
                        </Link>
                      </div>

                      <div className="border-t border-gray-100 pt-1">
                        <button
                          type="button"
                          onClick={cikisYap}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition cursor-pointer"
                        >
                          <FaArrowRightFromBracket />
                          Çıkış Yap
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/kayit" className="flex flex-col items-center text-gray-500 hover:text-orange-600 transition">
                  <FaUserPlus className="text-xl mb-1" />
                  <span className="text-[10px] font-medium">Kayıt Ol</span>
                </Link>
                <Link href="/giris" className="flex flex-col items-center text-gray-500 hover:text-orange-600 transition">
                  <FaArrowRightToBracket className="text-xl mb-1" />
                  <span className="text-[10px] font-medium">Giriş Yap</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}