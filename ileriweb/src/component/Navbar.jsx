"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { sepetToplamAdetGetir, getKullaniciBilgi } from "@/lib/userData";
import {
  FaMagnifyingGlass,
  FaHouse,
  FaHeart,
  FaCartShopping,
  FaUser,
  FaReceipt,
  FaRightFromBracket,
  FaCompass,
} from "react-icons/fa6";

export default function Navbar() {
  const [arama, setArama] = useState("");
  const [user, setUser] = useState(null);
  const [sepetAdet, setSepetAdet] = useState(0);
  const [profilAcik, setProfilAcik] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const menuRef = useRef(null);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    async function baslat() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const aktif = session?.user || null;
      setUser(aktif);
      if (aktif) {
        const adet = await sepetToplamAdetGetir();
        setSepetAdet(adet);
      } else {
        setSepetAdet(0);
      }
    }

    baslat();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const aktif = session?.user || null;
      setUser(aktif);
      if (aktif) {
        const adet = await sepetToplamAdetGetir();
        setSepetAdet(adet);
      } else {
        setSepetAdet(0);
      }
    });

    const sepetDinleyici = async () => {
      const adet = await sepetToplamAdetGetir();
      setSepetAdet(adet);
    };

    window.addEventListener("gusto:cart-updated", sepetDinleyici);

    const disariTiklama = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfilAcik(false);
      }
    };
    document.addEventListener("mousedown", disariTiklama);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("gusto:cart-updated", sepetDinleyici);
      document.removeEventListener("mousedown", disariTiklama);
    };
  }, [supabase]);

  const aramaYap = (e) => {
    e.preventDefault();
    const temiz = arama.trim();
    if (temiz) {
      router.push(`/urunler?q=${encodeURIComponent(temiz)}`);
    } else {
      router.push("/urunler");
    }
  };

  const cikisYap = async () => {
    await supabase.auth.signOut();
    setProfilAcik(false);
    setSepetAdet(0);
    router.push("/");
  };

  const kullaniciBilgi = getKullaniciBilgi(user);

  const linkClass = (aktif) =>
    `flex flex-col items-center gap-0.5 text-xs font-semibold transition px-2 py-1 rounded-xl ${
      aktif ? "text-[#D25E38]" : "text-gray-500 hover:text-[#D25E38]"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-10 h-10 bg-[#D25E38] rounded-xl flex items-center justify-center text-white shadow-sm group-hover:bg-[#b84e2c] transition">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              className="w-9 h-9"
            >
              <path d="M14 34h36a18 15 0 0 1-36 0z" fill="currentColor" />
              <rect x="24" y="48" width="16" height="4" rx="2" fill="currentColor" />
              <g fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
                <path d="M23 27c0-3 3-3 3-6s-3-3-3-6" />
                <path d="M32 27c0-3 3-3 3-6s-3-3-3-6" />
                <path d="M41 27c0-3 3-3 3-6s-3-3-3-6" />
              </g>
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-xl font-extrabold tracking-tight">
              <span className="text-gray-900">Gusto</span>
              <span className="text-[#D25E38]">Food</span>
            </span>
            <span className="text-[11px] font-medium text-gray-400 mt-0.5">
              Taze lezzetler kapında
            </span>
          </div>
        </Link>

        {/* Arama Kutusu */}
        <form onSubmit={aramaYap} className="flex-1 max-w-md hidden sm:block">
          <div className="relative">
            <FaMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="Yemek ara..."
              className="w-full bg-gray-100/90 border border-transparent focus:border-[#D25E38]/40 focus:bg-white rounded-xl pl-10 pr-4 py-2 text-sm text-gray-700 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#D25E38]/20 transition"
            />
          </div>
        </form>

        {/* Menü Linkleri */}
        <nav className="flex items-center gap-2 sm:gap-4">
          <Link href="/" className={linkClass(pathname === "/")}>
            <FaHouse size={17} />
            <span>Ana Sayfa</span>
          </Link>

          <Link href="/urunler" className={linkClass(pathname.startsWith("/urunler"))}>
            <FaCompass size={17} />
            <span>Keşfet</span>
          </Link>

          {user ? (
            <>
              <Link href="/favoriler" className={linkClass(pathname === "/favoriler")}>
                <FaHeart size={17} />
                <span>Favoriler</span>
              </Link>

              <Link href="/sepet" className={`relative ${linkClass(pathname === "/sepet")}`}>
                <div className="relative">
                  <FaCartShopping size={17} />
                  {sepetAdet > 0 && (
                    <span className="absolute -top-2 -right-2.5 min-w-[18px] h-[18px] px-1 bg-[#D25E38] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                      {sepetAdet}
                    </span>
                  )}
                </div>
                <span>Sepet</span>
              </Link>

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setProfilAcik((prev) => !prev)}
                  className={`${linkClass(profilAcik || pathname === "/siparislerim")} cursor-pointer`}
                >
                  <FaUser size={17} />
                  <span>Profil</span>
                </button>

                {profilAcik && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-bold text-gray-800 truncate">
                        {kullaniciBilgi?.kullanici_adi}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {kullaniciBilgi?.kullanici_email}
                      </p>
                    </div>

                    <Link
                      href="/siparislerim"
                      onClick={() => setProfilAcik(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-[#FDF1ED] hover:text-[#D25E38] transition"
                    >
                      <FaReceipt className="text-[#D25E38]" />
                      Siparişlerim
                    </Link>

                    <button
                      type="button"
                      onClick={cikisYap}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition cursor-pointer"
                    >
                      <FaRightFromBracket />
                      Çıkış Yap
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/giris"
                className="text-gray-700 hover:text-[#D25E38] px-3.5 py-2 rounded-xl text-xs font-bold border border-gray-200 hover:border-[#D25E38]/40 transition"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="bg-[#D25E38] text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#b84e2c] transition shadow-xs"
              >
                Kayıt Ol
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}