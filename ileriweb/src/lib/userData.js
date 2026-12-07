import { createClient } from "@/lib/supabase/client";

export const fiyatHesapla = (id) => Math.floor(Number(id) * 3 + 80);

export const getKullaniciBilgi = (user) => {
  if (!user) return null;
  return {
    user_id: user.id,
    kullanici_adi:
      user.user_metadata?.full_name?.trim() ||
      user.email?.split("@")[0] ||
      "Kullanıcı",
    kullanici_email: user.email || "",
  };
};

export const sepetGuncellendiBildir = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("gusto:cart-updated"));
  }
};

// ---------------- FAVORİLER ----------------

export async function favoriIdleriniGetir() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("favoriler")
    .select("product_id")
    .eq("user_id", user.id);

  if (error || !data) return [];
  return data.map((f) => f.product_id);
}

export async function favorileriGetir() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: favSatirlar, error } = await supabase
    .from("favoriler")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error || !favSatirlar || favSatirlar.length === 0) return [];

  const urunIdleri = favSatirlar.map((f) => f.product_id);
  const { data: urunler } = await supabase
    .from("product2")
    .select("*")
    .in("id", urunIdleri);

  const urunMap = new Map((urunler || []).map((u) => [u.id, u]));
  return favSatirlar.map((f) => urunMap.get(f.product_id)).filter(Boolean);
}

export async function favoriToggleDB(urun) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, action: null, message: "Önce giriş yapmalısınız." };

  const { data: mevcut } = await supabase
    .from("favoriler")
    .select("id")
    .eq("user_id", user.id)
    .eq("product_id", urun.id)
    .maybeSingle();

  if (mevcut) {
    const { error } = await supabase
      .from("favoriler")
      .delete()
      .eq("id", mevcut.id)
      .eq("user_id", user.id);

    if (error) return { ok: false, action: null, message: "Favori kaldırılamadı." };
    return { ok: true, action: "removed", message: `${urun.isim} favorilerden çıkarıldı.` };
  }

  const kullanici = getKullaniciBilgi(user);
  const { error } = await supabase.from("favoriler").insert({
    user_id: kullanici.user_id,
    product_id: urun.id,
    kullanici_adi: kullanici.kullanici_adi,
    kullanici_email: kullanici.kullanici_email,
    urun_adi: urun.isim,
  });

  if (error) return { ok: false, action: null, message: "Favori eklenemedi: " + error.message };
  return { ok: true, action: "added", message: `${urun.isim} favorilere eklendi!` };
}

export async function favoriEkleDB(urun) {
  return favoriToggleDB(urun);
}

export async function favoriSilDB(productId) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { error } = await supabase
    .from("favoriler")
    .delete()
    .eq("user_id", user.id)
    .eq("product_id", productId);

  return { ok: !error };
}

// ---------------- SEPET ----------------

export async function sepetHaritasiGetir() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return {};

  const { data, error } = await supabase
    .from("sepet")
    .select("id, product_id, adet")
    .eq("user_id", user.id);

  if (error || !data) return {};

  const harita = {};
  data.forEach((satir) => {
    harita[satir.product_id] = { sepet_id: satir.id, adet: satir.adet };
  });
  return harita;
}

export async function sepetiGetir() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: sepetSatirlar, error } = await supabase
    .from("sepet")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error || !sepetSatirlar || sepetSatirlar.length === 0) return [];

  const urunIdleri = sepetSatirlar.map((s) => s.product_id);
  const { data: urunler } = await supabase
    .from("product2")
    .select("*")
    .in("id", urunIdleri);

  const urunMap = new Map((urunler || []).map((u) => [u.id, u]));

  return sepetSatirlar
    .map((satir) => {
      const urun = urunMap.get(satir.product_id);
      if (!urun) return null;
      return {
        sepet_id: satir.id,
        product_id: satir.product_id,
        adet: satir.adet,
        isim: urun.isim,
        image: urun.image,
        cuisine: urun.cuisine,
        birim_fiyat: fiyatHesapla(urun.id),
      };
    })
    .filter(Boolean);
}

export async function sepetToplamAdetGetir() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 0;

  const { data, error } = await supabase
    .from("sepet")
    .select("adet")
    .eq("user_id", user.id);

  if (error || !data) return 0;
  return data.reduce((toplam, satir) => toplam + (satir.adet || 0), 0);
}

export async function sepeteEkleDB(urun) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Önce giriş yapmalısınız." };

  const { data: mevcut } = await supabase
    .from("sepet")
    .select("id, adet")
    .eq("user_id", user.id)
    .eq("product_id", urun.id)
    .maybeSingle();

  if (mevcut) {
    const { error } = await supabase
      .from("sepet")
      .update({ adet: mevcut.adet + 1 })
      .eq("id", mevcut.id)
      .eq("user_id", user.id);

    if (error) return { ok: false, message: "Sepet güncellenemedi: " + error.message };
  } else {
    const kullanici = getKullaniciBilgi(user);
    const { error } = await supabase.from("sepet").insert({
      user_id: kullanici.user_id,
      product_id: urun.id,
      adet: 1,
      kullanici_adi: kullanici.kullanici_adi,
      kullanici_email: kullanici.kullanici_email,
      urun_adi: urun.isim,
    });

    if (error) return { ok: false, message: "Sepete eklenemedi: " + error.message };
  }

  sepetGuncellendiBildir();
  return { ok: true, message: `${urun.isim} sepete eklendi!` };
}

export async function sepetAdetGuncelleDB(sepetId, yeniAdet) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  if (yeniAdet <= 0) {
    return sepettenSilDB(sepetId);
  }

  const { error } = await supabase
    .from("sepet")
    .update({ adet: yeniAdet })
    .eq("id", sepetId)
    .eq("user_id", user.id);

  if (!error) sepetGuncellendiBildir();
  return { ok: !error };
}

export async function sepettenSilDB(sepetId) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { error } = await supabase
    .from("sepet")
    .delete()
    .eq("id", sepetId)
    .eq("user_id", user.id);

  if (!error) sepetGuncellendiBildir();
  return { ok: !error };
}

// ---------------- SİPARİŞLER ----------------

export async function siparisTamamlaDB(sepetUrunleri) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, message: "Oturum bulunamadı." };
  if (!sepetUrunleri || sepetUrunleri.length === 0) {
    return { ok: false, message: "Sepetiniz boş." };
  }

  const kullanici = getKullaniciBilgi(user);

  const urunlerJson = sepetUrunleri.map((item) => {
    const birimFiyat = fiyatHesapla(item.product_id);
    return {
      product_id: item.product_id,
      isim: item.isim,
      adet: item.adet,
      birim_fiyat: birimFiyat,
      toplam_fiyat: birimFiyat * item.adet,
      image: item.image,
    };
  });

  const toplamTutar = urunlerJson.reduce((acc, u) => acc + u.toplam_fiyat, 0);

  const { data: yeniSiparis, error: siparisHata } = await supabase
    .from("siparisler")
    .insert({
      user_id: kullanici.user_id,
      kullanici_adi: kullanici.kullanici_adi,
      kullanici_email: kullanici.kullanici_email,
      urunler: urunlerJson,
      toplam_tutar: toplamTutar,
      durum: "Sipariş Alındı",
    })
    .select("id")
    .single();

  if (siparisHata || !yeniSiparis) {
    return { ok: false, message: "Sipariş oluşturulamadı: " + siparisHata?.message };
  }

  const detaySatirlari = urunlerJson.map((u) => ({
    siparis_id: yeniSiparis.id,
    user_id: kullanici.user_id,
    kullanici_adi: kullanici.kullanici_adi,
    kullanici_email: kullanici.kullanici_email,
    product_id: u.product_id,
    urun_adi: u.isim,
    adet: u.adet,
    birim_fiyat: u.birim_fiyat,
    toplam_fiyat: u.toplam_fiyat,
  }));

  const { error: detayHata } = await supabase
    .from("siparis_detaylari")
    .insert(detaySatirlari);

  if (detayHata) {
    return { ok: false, message: "Sipariş detayları kaydedilemedi: " + detayHata.message };
  }

  await supabase.from("sepet").delete().eq("user_id", kullanici.user_id);
  sepetGuncellendiBildir();

  return { ok: true, siparisId: yeniSiparis.id };
}

export async function siparisleriGetir() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("siparisler")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data;
}