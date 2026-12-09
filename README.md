# GustoFood — Web Uygulaması

**GustoFood**, Next.js, Tailwind CSS ve Supabase kullanılarak geliştirilmiş full-stack bir yemek sipariş ve tarif keşif web uygulamasıdır. Aynı Supabase veritabanını paylaşan [GustoFood Mobil Uygulaması (Expo)](https://github.com/hayatiseymen/expo-go-proje) ile görsel ve işlevsel olarak senkronize çalışır.

**Canlı Demo:** [gustofood-next-js.vercel.app](https://gustofood-next-js.vercel.app)

## Özellikler

- **Ana Sayfa:** Öne çıkan yemek slaytı, popüler lezzetler vitrini ve üst menüden hızlı arama.
- **Keşfet:** Arama, mutfak/öğün filtreleri ve sıralama seçenekleriyle tüm yemekleri listeleme.
- **Ürün Detay:** Porsiyon, hazırlık/pişirme süresi, kalori (`kcal`), puan bilgileri ve doğrudan `(- adet +)` sepet kontrolü.
- **Üyelik:** Supabase Auth ile kullanıcı kayıt, giriş ve oturum yönetimi.
- **Favoriler:** Beğenilen yemekleri kaydetme ve favori listesini tek tıkla yönetme.
- **Sepet ve Siparişlerim:** Akıllı adet güncelleme, toplam tutar hesaplama, sipariş oluşturma ve geçmiş siparişleri görüntüleme.

## Kullanılan Teknolojiler

- **Next.js** (App Router) & **React**
- **JavaScript**
- **Tailwind CSS**
- **React Icons** (`react-icons`)
- **Supabase** (Authentication & PostgreSQL)

## Kurulum ve Çalıştırma

1. Repoyu klonlayın ve proje klasörüne girin:
   ```bash
   git clone [https://github.com/hayatiseymen/Next-js-proje.git](https://github.com/hayatiseymen/Next-js-proje.git)
   cd Next-js-proje/ileriweb
   ```

2. Gerekli paketleri yükleyin:
   ```bash
   npm install
   ```

3. `ileriweb` klasörü içine `.env.local` dosyası oluşturup kendi Supabase bilgilerinizi ekleyin:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```

Uygulama `http://localhost:3000` adresinde çalışacaktır.