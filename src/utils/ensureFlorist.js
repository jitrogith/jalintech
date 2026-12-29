const {
  sequelize,
  Category,
  Template,
  TemplateFeature,
  FloristSetting,
  FloristCategory,
  FloristProduct,
  FloristCustomer,
  FloristDeliverySlot,
  FloristBlockedDate,
  FloristOrder,
  FloristOrderItem,
  FloristPayment,
  FloristDeliveryProof,
  FloristStatusHistory,
  FloristTestimonial,
  FloristCustomMenu,
} = require('../models');

let initPromise = null;

const DEFAULT_TRUST_ITEMS = [
  {
    key: 'delivery',
    enabled: true,
    icon: 'Truck',
    title_id: 'Pengiriman Terjadwal',
    sub_id: 'Pilih tanggal & slot waktu',
    title_en: 'Scheduled Delivery',
    sub_en: 'Choose your date & slot',
  },
  {
    key: 'fresh',
    enabled: true,
    icon: 'Flower2',
    title_id: 'Jaminan Bunga Segar',
    sub_id: '100% dipilih setiap pagi',
    title_en: 'Fresh Guarantee',
    sub_en: '100% handpicked daily',
  },
  {
    key: 'qris',
    enabled: true,
    icon: 'QrCode',
    title_id: 'Bayar Mudah QRIS',
    sub_id: 'Verifikasi manual oleh pemilik',
    title_en: 'Easy QRIS Payment',
    sub_en: 'Owner-verified receipts',
  },
  {
    key: 'proof',
    enabled: true,
    icon: 'Camera',
    title_id: 'Foto Bukti Kirim',
    sub_id: 'Pantau pesanan saat tiba',
    title_en: 'Delivery Proof Photo',
    sub_en: 'See your gift arrive',
  },
];

const DEFAULT_SOCIAL_LINKS = {
  youtube: { enabled: true, url: 'https://youtube.com/@bloomandco.id' },
  instagram: { enabled: true, url: 'https://instagram.com/bloomandco.id' },
  facebook: { enabled: true, url: 'https://facebook.com/bloomandco.id' },
  tiktok: { enabled: true, url: 'https://tiktok.com/@bloomandco.id' },
  threads: { enabled: false, url: '' },
  pinterest: { enabled: false, url: '' },
  discord: { enabled: false, url: '' },
  x: { enabled: false, url: '' },
  linkedin: { enabled: false, url: '' },
};

const CAT_ID_MAP = {
  bouquets: { name_id: 'Buket Bunga', description_id: 'Buket musiman dirangkai tangan segar setiap pagi.' },
  roses: { name_id: 'Bunga Mawar', description_id: 'Mawar tangkai panjang bertekstur lembut dengan warna romantis.' },
  plants: { name_id: 'Tanaman Hias', description_id: 'Tanaman hias indoor dan anggrek dalam pot keramik elegan.' },
  'gift-boxes': { name_id: 'Kotak Hadiah', description_id: 'Kotak beludru khas dan kotak bunga kenangan eksklusif.' },
  lilies: { name_id: 'Bunga Lili', description_id: 'Lili oriental putih yang harum dan rangkaian keranjang tenang.' },
  tulips: { name_id: 'Bunga Tulip', description_id: 'Tulip Belanda warna pastel impor berbalut kertas linen krem.' },
  birthday: { name_id: 'Ulang Tahun', description_id: 'Rangkaian ceria agar momen ulang tahun semakin berkesan.' },
  anniversary: { name_id: 'Hari Jadi', description_id: 'Mawar romantis abadi untuk merayakan setiap momen bersama.' },
  congratulations: { name_id: 'Ucapan Selamat', description_id: 'Rayakan promosi, wisuda, dan pembukaan usaha baru.' },
  'new-baby': { name_id: 'Kelahiran Bayi', description_id: 'Nuansa pastel lembut menyambut kehadiran sang buah hati.' },
  sympathy: { name_id: 'Duka Cita', description_id: 'Rangkaian putih anggun untuk menyampaikan rasa belasungkawa.' },
  'love-romance': { name_id: 'Cinta & Romantis', description_id: 'Ungkapkan isi hati dengan mawar taman dan anggrek pilihan.' },
};

const PROD_ID_MAP = {
  'blush-pink-rose-hatbox': {
    name_id: 'Kotak Topi Mawar Merah Muda',
    description_id: 'Rangkaian kubah romantis berisi 24 mawar taman merah muda lembut dan peach pucat di dalam kotak beludru khas kami. Dilengkapi kartu ucapan pita gratis.',
  },
  'red-rose-luxury-bouquet': {
    name_id: 'Buket Mewah Mawar Merah',
    description_id: 'Dua puluh empat mawar merah tua bertekstur beludru dirangkai rapat dalam vas kaca silinder bening dengan pita satin burgundy.',
  },
  'white-lily-basket': {
    name_id: 'Keranjang Lili Putih',
    description_id: 'Lili oriental putih yang mekar anggun, mawar gading, dan daun kayu putih hijau sage dalam keranjang anyaman rotan alami.',
  },
  'champagne-celebration-vase': {
    name_id: 'Vas Perayaan Champagne',
    description_id: 'Mawar warna champagne, peach, dan krem mentega berpadu dengan aksen eukaliptus dalam vas kaca beralur dengan pita satin emas.',
  },
  'orchid-elegance-ceramic': {
    name_id: 'Anggrek Elegan Keramik',
    description_id: 'Anggrek bulan merah muda lembut dan putih salju dalam pot keramik gading beralur dengan alas lumut. Tahan mekar hingga 6-10 minggu di dalam ruangan.',
  },
  'premium-blush-gift-box': {
    name_id: 'Kotak Hadiah Blush Premium',
    description_id: 'Kotak hadiah eksklusif penuh mawar taman krem dan merah muda lembut dengan pita satin lebar. Cantik sebagai pajangan tanpa perlu vas tambahan.',
  },
  'pastel-tulip-linen-wrap': {
    name_id: 'Buket Tulip Pastel Linen',
    description_id: 'Lima belas tulip Belanda impor warna merah muda, peach, dan gading dibungkus kertas linen krem bertekstur dengan pita sutra hijau sage.',
  },
  'welcome-baby-blue-hatbox': {
    name_id: 'Kotak Hadiah Bayi Biru',
    description_id: 'Hydrangea biru muda, mawar semprot krem, dan lisianthus putih dalam kotak bundar biru langit dengan boneka beruang kecil yang manis.',
  },
  'serene-white-sympathy-vase': {
    name_id: 'Vas Duka Cita Putih Tenang',
    description_id: 'Rangkaian penuh penghormatan berisi lili calla putih, mawar gading, krisan putih, dan daun eukaliptus dalam vas keramik putih tinggi.',
  },
  'green-serenity-indoor-plant': {
    name_id: 'Tanaman Hias Hijau Serenity',
    description_id: 'Tanaman indoor Calathea yang sehat dan rimbun dalam pot keramik krem minimalis bertabur kerikil halus. Hadiah tahan lama untuk rumah atau kantor.',
  },
};

async function ensureColumnRaw(tableName, colName, sqlDef) {
  try {
    const rows = await sequelize.query(
      'SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :tableName AND COLUMN_NAME = :colName',
      {
        replacements: { tableName, colName },
        type: sequelize.QueryTypes.SELECT,
      }
    );
    if (!rows || rows.length === 0) {
      await sequelize.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${colName}\` ${sqlDef}`);
      console.log(`[Florist] Added column ${tableName}.${colName}`);
    }
  } catch (err) {
    // Ignore duplicate column error (1060) and log anything else clearly
    if (err?.parent?.errno !== 1060 && err?.original?.errno !== 1060) {
      console.error(`[Florist] ensureColumnRaw(${tableName}.${colName}) error:`, err.message);
      throw err;
    }
  }
}

async function runBootstrap() {
  // 1. Ensure all florist_* tables exist
  const orderedModels = [
    FloristSetting,
    FloristCategory,
    FloristProduct,
    FloristCustomer,
    FloristDeliverySlot,
    FloristBlockedDate,
    FloristOrder,
    FloristOrderItem,
    FloristPayment,
    FloristDeliveryProof,
    FloristStatusHistory,
    FloristTestimonial,
    FloristCustomMenu,
  ];
  for (const model of orderedModels) {
    await model.sync();
  }

  // 1b. Safely add bilingual, hero/about text & social media columns on existing deployments
  await ensureColumnRaw('florist_settings', 'show_social_media', 'TINYINT(1) NOT NULL DEFAULT 1');
  await ensureColumnRaw('florist_settings', 'social_links_json', 'TEXT NULL');
  await ensureColumnRaw('florist_settings', 'hero_badge_id', 'VARCHAR(120) NULL');
  await ensureColumnRaw('florist_settings', 'show_hero_badge', 'TINYINT(1) NOT NULL DEFAULT 1');
  await ensureColumnRaw('florist_settings', 'hero_title_id', 'VARCHAR(160) NULL');
  await ensureColumnRaw('florist_settings', 'hero_title_accent_id', 'VARCHAR(160) NULL');
  await ensureColumnRaw('florist_settings', 'show_hero_title', 'TINYINT(1) NOT NULL DEFAULT 1');
  await ensureColumnRaw('florist_settings', 'hero_subtitle_id', 'TEXT NULL');
  await ensureColumnRaw('florist_settings', 'show_hero_subtitle', 'TINYINT(1) NOT NULL DEFAULT 1');
  await ensureColumnRaw('florist_settings', 'about_image', 'VARCHAR(300) NULL');
  await ensureColumnRaw('florist_settings', 'about_kicker', 'VARCHAR(120) NULL');
  await ensureColumnRaw('florist_settings', 'about_kicker_id', 'VARCHAR(120) NULL');
  await ensureColumnRaw('florist_settings', 'about_title', 'VARCHAR(180) NULL');
  await ensureColumnRaw('florist_settings', 'about_title_id', 'VARCHAR(180) NULL');
  await ensureColumnRaw('florist_settings', 'about_body', 'TEXT NULL');
  await ensureColumnRaw('florist_settings', 'about_body_id', 'TEXT NULL');
  await ensureColumnRaw('florist_settings', 'announcement_text_en', 'VARCHAR(240) NULL');
  await ensureColumnRaw('florist_settings', 'show_announcement', 'TINYINT(1) NOT NULL DEFAULT 1');
  await ensureColumnRaw('florist_settings', 'theme_primary', "VARCHAR(20) NULL DEFAULT '#3D4A3A'");
  await ensureColumnRaw('florist_settings', 'theme_accent', "VARCHAR(20) NULL DEFAULT '#E8B4B8'");
  await ensureColumnRaw('florist_settings', 'theme_accent_deep', "VARCHAR(20) NULL DEFAULT '#D28F96'");
  await ensureColumnRaw('florist_settings', 'theme_bg', "VARCHAR(20) NULL DEFAULT '#FAF8F4'");
  await ensureColumnRaw('florist_settings', 'theme_hero_accent', "VARCHAR(20) NULL DEFAULT '#B96F78'");
  await ensureColumnRaw('florist_settings', 'trust_items_json', 'TEXT NULL');
  await ensureColumnRaw('florist_settings', 'hero_image', 'VARCHAR(300) NULL');
  await ensureColumnRaw('florist_custom_menus', 'show_cta', 'TINYINT(1) NOT NULL DEFAULT 1');
  await ensureColumnRaw('florist_custom_menus', 'cta_label_id', "VARCHAR(80) NULL DEFAULT 'Lihat Katalog'");
  await ensureColumnRaw('florist_custom_menus', 'cta_label_en', "VARCHAR(80) NULL DEFAULT 'Browse Catalog'");
  await ensureColumnRaw('florist_custom_menus', 'cta_target', "VARCHAR(120) NULL DEFAULT 'shop'");
  await ensureColumnRaw('florist_settings', 'site_slug', "VARCHAR(40) NOT NULL DEFAULT 'ecomflorist1'");
  await ensureColumnRaw('florist_testimonials', 'site_slug', "VARCHAR(40) NOT NULL DEFAULT 'ecomflorist1'");
  await ensureColumnRaw('florist_custom_menus', 'site_slug', "VARCHAR(40) NOT NULL DEFAULT 'ecomflorist1'");
  await ensureColumnRaw('florist_testimonials', 'occasion_en', 'VARCHAR(80) NULL');

  // Ensure florist_custom_menus allows same slug (e.g. 'tentang') across different site_slug templates
  try {
    const idxRows = await sequelize.query(
      "SELECT DISTINCT INDEX_NAME, GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS cols FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'florist_custom_menus' AND NON_UNIQUE = 0 AND INDEX_NAME != 'PRIMARY' GROUP BY INDEX_NAME",
      { type: sequelize.QueryTypes.SELECT }
    );
    for (const idx of idxRows) {
      if (String(idx.cols).toLowerCase() === 'slug') {
        await sequelize.query(`ALTER TABLE \`florist_custom_menus\` DROP INDEX \`${idx.INDEX_NAME}\``);
        console.log(`[Florist] Dropped single-column unique index ${idx.INDEX_NAME} on florist_custom_menus.slug`);
      }
    }
    const hasComposite = idxRows.some((idx) => String(idx.cols).toLowerCase() === 'site_slug,slug');
    if (!hasComposite) {
      await sequelize.query(
        'ALTER TABLE `florist_custom_menus` ADD UNIQUE INDEX `uniq_florist_custom_menu_site_slug` (`site_slug`, `slug`)'
      );
      console.log('[Florist] Added composite unique index uniq_florist_custom_menu_site_slug');
    }
  } catch (err) {
    console.warn('[Florist] Index adjustment warning on florist_custom_menus:', err.message);
  }

  // Ensure existing rows belong to ecomflorist1
  await sequelize.query("UPDATE `florist_settings` SET `site_slug` = 'ecomflorist1' WHERE `site_slug` IS NULL OR `site_slug` = ''");
  await sequelize.query("UPDATE `florist_testimonials` SET `site_slug` = 'ecomflorist1' WHERE `site_slug` IS NULL OR `site_slug` = ''");
  await sequelize.query("UPDATE `florist_custom_menus` SET `site_slug` = 'ecomflorist1' WHERE `site_slug` IS NULL OR `site_slug` = ''");
  await ensureColumnRaw('florist_testimonials', 'quote_en', 'TEXT NULL');
  await ensureColumnRaw('florist_categories', 'name_id', 'VARCHAR(120) NULL');
  await ensureColumnRaw('florist_categories', 'description_id', 'TEXT NULL');
  await ensureColumnRaw('florist_products', 'name_id', 'VARCHAR(180) NULL');
  await ensureColumnRaw('florist_products', 'description_id', 'TEXT NULL');

  // 2. Settings (single row)
  if ((await FloristSetting.count()) === 0) {
    await FloristSetting.create({
      store_name: 'Bloom & Co.',
      store_tagline: 'FLOWERS & GIFTS',
      store_logo: null,
      store_address: 'Jl. Senopati No. 48, Kebayoran Baru, Jakarta Selatan 12190',
      store_phone: '6281234567890',
      whatsapp_number: '6281234567890',
      store_email: 'hello@bloomandco.id',
      store_hours: 'Senin - Minggu: 08:00 - 20:00 WIB',
      currency_symbol: 'Rp',
      announcement_text: 'Gratis Ongkir untuk pesanan di atas Rp 500.000',
      hero_badge: 'BUNGA SEGAR, DIRANGKAI DENGAN CINTA',
      hero_title: 'Jadikan Setiap Momen',
      hero_title_accent: 'Mekar Lebih Indah',
      hero_subtitle:
        'Kirimkan cinta, kebahagiaan, dan kenangan tak terlupakan melalui rangkaian bunga terbaik kami.',
      qris_image: '/assets/ecomflorist1/sample-qris.png',
      qris_account_name: 'Bloom & Co. Florist Studio',
      payment_instructions:
        '1. Buka aplikasi bank atau e-wallet (GoPay, OVO, DANA, ShopeePay, BCA, Mandiri, BRI).\n2. Scan kode QRIS di atas dan masukkan NOMINAL PERSIS sesuai total pesanan.\n3. Selesaikan pembayaran lalu simpan screenshot bukti bayar.\n4. Unggah bukti pembayaran di bawah ini agar pemilik toko memverifikasi secara manual.',
      delivery_fee: 25000,
      free_delivery_min: 500000,
      min_lead_days: 0,
      max_advance_days: 60,
      instagram_url: 'https://instagram.com/bloomandco.id',
      tiktok_url: 'https://tiktok.com/@bloomandco.id',
      facebook_url: 'https://facebook.com/bloomandco.id',
      show_social_media: true,
      social_links_json: JSON.stringify(DEFAULT_SOCIAL_LINKS),
      ga_measurement_id: '',
      gsc_verification: '',
      seo_description:
        'Rangkaian buket bunga segar, kotak mawar mewah, lili, tulip, anggrek, dan hampers bunga dengan jadwal pengiriman fleksibel dan pembayaran QRIS.',
    });
  } else {
    const s = await FloristSetting.findOne();
    if (s) {
      const patch = {};
      if (!s.social_links_json) {
        const merged = { ...DEFAULT_SOCIAL_LINKS };
        if (s.instagram_url) merged.instagram = { enabled: true, url: s.instagram_url };
        if (s.tiktok_url) merged.tiktok = { enabled: true, url: s.tiktok_url };
        if (s.facebook_url) merged.facebook = { enabled: true, url: s.facebook_url };
        patch.show_social_media = true;
        patch.social_links_json = JSON.stringify(merged);
      }
      if (!s.hero_badge_id) patch.hero_badge_id = 'BUNGA SEGAR, DIRANGKAI DENGAN CINTA';
      if (!s.hero_title_id) patch.hero_title_id = 'Jadikan Setiap Momen';
      if (!s.hero_title_accent_id) patch.hero_title_accent_id = 'Mekar Lebih Indah';
      if (!s.hero_subtitle_id) {
        patch.hero_subtitle_id = 'Kirimkan cinta, kebahagiaan, dan kenangan tak terlupakan melalui rangkaian bunga terbaik kami.';
      }
      if (!s.hero_badge || s.hero_badge === 'BUNGA SEGAR, DIRANGKAI DENGAN CINTA') {
        patch.hero_badge = 'FRESH FLOWERS, MADE WITH LOVE';
      }
      if (!s.hero_title || s.hero_title === 'Jadikan Setiap Momen') {
        patch.hero_title = 'Make Every Moment';
      }
      if (!s.hero_title_accent || s.hero_title_accent === 'Mekar Lebih Indah') {
        patch.hero_title_accent = 'Bloom Beautifully';
      }
      if (!s.hero_subtitle || s.hero_subtitle.startsWith('Kirimkan cinta')) {
        patch.hero_subtitle = 'Send love, happiness, and unforgettable memories through beautiful flower arrangements.';
      }
      if (!s.about_image) patch.about_image = '/assets/ecomflorist1/prod-white-lilies.jpg';
      if (!s.about_kicker_id) patch.about_kicker_id = 'Cerita Kami';
      if (!s.about_kicker) patch.about_kicker = 'Our Story';
      if (!s.about_title_id) patch.about_title_id = 'Dirangkai dengan Tangan, Dikirim dengan Hati';
      if (!s.about_title) patch.about_title = 'Crafted by Hand, Delivered with Heart';
      if (!s.about_body_id) {
        patch.about_body_id = 'Bloom & Co. adalah studio florist independen yang merangkai setiap buket secara segar setiap pagi. Pesan lebih awal untuk tanggal spesial Anda, bayar mudah via QRIS, dan dapatkan foto bukti pengiriman asli di halaman pesanan.';
      }
      if (!s.about_body) {
        patch.about_body = 'Bloom & Co. is an independent single-store florist studio dedicated to turning milestones into lasting floral memories. Every bouquet is arranged fresh each morning, paid easily via QRIS, and photographed upon delivery.';
      }
      if (!s.announcement_text || s.announcement_text === 'Free Delivery on orders over Rp 500.000') {
        patch.announcement_text = 'Gratis Ongkir untuk pesanan di atas Rp 500.000';
      }
      if (!s.announcement_text_en) {
        patch.announcement_text_en = 'Free Delivery on orders over Rp 500.000';
      }
      if (!s.theme_primary) patch.theme_primary = '#3D4A3A';
      if (!s.theme_accent) patch.theme_accent = '#E8B4B8';
      if (!s.theme_accent_deep) patch.theme_accent_deep = '#D28F96';
      if (!s.theme_bg) patch.theme_bg = '#FAF8F4';
      if (!s.theme_hero_accent) patch.theme_hero_accent = '#B96F78';
      if (!s.trust_items_json) patch.trust_items_json = JSON.stringify(DEFAULT_TRUST_ITEMS);
      if (!s.hero_image) patch.hero_image = '/assets/ecomflorist1/hero-banner.jpg';
      if (Object.keys(patch).length > 0) {
        await s.update(patch);
      }
    }
  }

  // 3. Categories & Occasions + ID backfill
  const cats = [
    { name: 'Bouquets', slug: 'bouquets', description: 'Hand-tied seasonal bouquets crafted fresh every morning.', image_url: '/assets/ecomflorist1/prod-blush-roses.jpg', type: 'category', sort_order: 1 },
    { name: 'Roses', slug: 'roses', description: 'Velvety long-stem and garden roses in romantic shades.', image_url: '/assets/ecomflorist1/prod-red-roses.jpg', type: 'category', sort_order: 2 },
    { name: 'Plants', slug: 'plants', description: 'Lush botanical houseplants and orchids in ceramic vessels.', image_url: '/assets/ecomflorist1/prod-green-plant.jpg', type: 'category', sort_order: 3 },
    { name: 'Gift Boxes', slug: 'gift-boxes', description: 'Signature velvet hatboxes and keepsake floral gift boxes.', image_url: '/assets/ecomflorist1/prod-gift-box.jpg', type: 'category', sort_order: 4 },
    { name: 'Lilies', slug: 'lilies', description: 'Fragrant white oriental lilies and serene baskets.', image_url: '/assets/ecomflorist1/prod-white-lilies.jpg', type: 'category', sort_order: 5 },
    { name: 'Tulips', slug: 'tulips', description: 'Imported pastel Dutch tulips wrapped in cream linen.', image_url: '/assets/ecomflorist1/prod-pastel-tulips.jpg', type: 'category', sort_order: 6 },
    { name: 'Birthday', slug: 'birthday', description: 'Bright joyful blooms to make their birthday unforgettable.', image_url: '/assets/ecomflorist1/prod-blush-roses.jpg', type: 'occasion', sort_order: 1 },
    { name: 'Anniversary', slug: 'anniversary', description: 'Timeless romantic roses celebrating every milestone together.', image_url: '/assets/ecomflorist1/prod-red-roses.jpg', type: 'occasion', sort_order: 2 },
    { name: 'Congratulations', slug: 'congratulations', description: 'Celebrate promotions, graduations, and grand openings.', image_url: '/assets/ecomflorist1/occ-congrats.jpg', type: 'occasion', sort_order: 3 },
    { name: 'New Baby', slug: 'new-baby', description: 'Soft pastel blooms welcoming the newest little arrival.', image_url: '/assets/ecomflorist1/occ-new-baby.jpg', type: 'occasion', sort_order: 4 },
    { name: 'Sympathy', slug: 'sympathy', description: 'Graceful white arrangements expressing heartfelt condolences.', image_url: '/assets/ecomflorist1/occ-sympathy.jpg', type: 'occasion', sort_order: 5 },
    { name: 'Love & Romance', slug: 'love-romance', description: 'Speak from the heart with lush garden roses and orchids.', image_url: '/assets/ecomflorist1/prod-gift-box.jpg', type: 'occasion', sort_order: 6 },
  ];
  for (const c of cats) {
    const idMeta = CAT_ID_MAP[c.slug] || {};
    const [row] = await FloristCategory.findOrCreate({
      where: { slug: c.slug },
      defaults: { ...c, ...idMeta, is_active: true },
    });
    if (!row.name_id && idMeta.name_id) {
      await row.update({ name_id: idMeta.name_id, description_id: idMeta.description_id });
    }
  }

  // 4. Products (seed if empty, backfill ID translations if null)
  if ((await FloristProduct.count()) === 0) {
    const catRows = await FloristCategory.findAll();
    const catId = Object.fromEntries(catRows.map((r) => [r.slug, r.id]));
    const products = [
      {
        name: 'Blush Pink Rose Hatbox',
        slug: 'blush-pink-rose-hatbox',
        category_id: catId['gift-boxes'],
        occasion_id: catId['birthday'],
        description: 'A romantic dome of 24 hand-selected blush pink and pale peach garden roses nested inside our signature matte velvet hatbox. Includes a complimentary handwritten ribbon card.',
        price: 485000,
        stock: 18,
        images_json: ['/assets/ecomflorist1/prod-blush-roses.jpg', '/assets/ecomflorist1/prod-gift-box.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 4.9,
        review_count: 128,
      },
      {
        name: 'Red Rose Luxury Bouquet',
        slug: 'red-rose-luxury-bouquet',
        category_id: catId['roses'],
        occasion_id: catId['anniversary'],
        description: 'Twenty-four velvety deep crimson roses arranged lushly in a crystal-clear cylindrical glass vase finished with a burgundy satin ribbon.',
        price: 595000,
        stock: 14,
        images_json: ['/assets/ecomflorist1/prod-red-roses.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 4.9,
        review_count: 96,
      },
      {
        name: 'White Lily Basket',
        slug: 'white-lily-basket',
        category_id: catId['lilies'],
        occasion_id: catId['sympathy'],
        description: 'Graceful blooming white oriental lilies, ivory garden roses, and fresh sage eucalyptus arranged in a light woven wicker basket.',
        price: 425000,
        stock: 12,
        images_json: ['/assets/ecomflorist1/prod-white-lilies.jpg', '/assets/ecomflorist1/occ-sympathy.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 4.8,
        review_count: 74,
      },
      {
        name: 'Champagne Celebration Vase',
        slug: 'champagne-celebration-vase',
        category_id: catId['bouquets'],
        occasion_id: catId['congratulations'],
        description: 'Soft champagne, peach, and buttercream roses accented with delicate eucalyptus in a fluted glass vase tied with a muted gold satin ribbon.',
        price: 460000,
        stock: 15,
        images_json: ['/assets/ecomflorist1/occ-congrats.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 4.9,
        review_count: 52,
      },
      {
        name: 'Orchid Elegance Ceramic',
        slug: 'orchid-elegance-ceramic',
        category_id: catId['plants'],
        occasion_id: catId['love-romance'],
        description: 'Cascading blush-pink and snowy white Phalaenopsis orchids potted in a fluted matte ivory ceramic planter with soft moss base.',
        price: 540000,
        stock: 9,
        images_json: ['/assets/ecomflorist1/prod-orchid-elegance.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 4.8,
        review_count: 68,
      },
      {
        name: 'Premium Blush Gift Box',
        slug: 'premium-blush-gift-box',
        category_id: catId['gift-boxes'],
        occasion_id: catId['love-romance'],
        description: 'Our signature keepsake gift box brimming with cream and dusty blush garden roses finished with a generous blush satin bow.',
        price: 620000,
        stock: 10,
        images_json: ['/assets/ecomflorist1/prod-gift-box.jpg', '/assets/ecomflorist1/prod-blush-roses.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 5.0,
        review_count: 41,
      },
      {
        name: 'Pastel Tulip Linen Wrap',
        slug: 'pastel-tulip-linen-wrap',
        category_id: catId['tulips'],
        occasion_id: catId['birthday'],
        description: 'Fifteen imported pastel pink, peach, and creamy ivory Dutch tulips hand-tied and wrapped in warm cream linen kraft paper with a sage silk ribbon.',
        price: 395000,
        stock: 16,
        images_json: ['/assets/ecomflorist1/prod-pastel-tulips.jpg'],
        is_featured: true,
        is_bestseller: false,
        rating: 4.9,
        review_count: 37,
      },
      {
        name: 'Welcome Baby Blue Hatbox',
        slug: 'welcome-baby-blue-hatbox',
        category_id: catId['gift-boxes'],
        occasion_id: catId['new-baby'],
        description: 'Powder-blue hydrangeas, cream spray roses, and white lisianthus arranged in a sky-blue round hatbox with an adorable keepsake teddy bear.',
        price: 495000,
        stock: 11,
        images_json: ['/assets/ecomflorist1/occ-new-baby.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.9,
        review_count: 29,
      },
      {
        name: 'Serene White Sympathy Vase',
        slug: 'serene-white-sympathy-vase',
        category_id: catId['lilies'],
        occasion_id: catId['sympathy'],
        description: 'A dignified arrangement of white calla lilies, ivory roses, white chrysanthemums, and silvery-sage eucalyptus in a tall matte white vase.',
        price: 520000,
        stock: 10,
        images_json: ['/assets/ecomflorist1/occ-sympathy.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.8,
        review_count: 22,
      },
      {
        name: 'Green Serenity Indoor Plant',
        slug: 'green-serenity-indoor-plant',
        category_id: catId['plants'],
        occasion_id: catId['congratulations'],
        description: 'A healthy lush Calathea indoor botanical nestled in a minimal matte cream ceramic planter topped with smooth river pebbles.',
        price: 315000,
        stock: 20,
        images_json: ['/assets/ecomflorist1/prod-green-plant.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.7,
        review_count: 31,
      },
    ];
    for (const p of products) {
      const idMeta = PROD_ID_MAP[p.slug] || {};
      await FloristProduct.findOrCreate({
        where: { slug: p.slug },
        defaults: { ...p, ...idMeta, is_available: true, is_active: true },
      });
    }
  } else {
    const existingProducts = await FloristProduct.findAll();
    for (const p of existingProducts) {
      const idMeta = PROD_ID_MAP[p.slug];
      if (idMeta && !p.name_id) {
        await p.update({ name_id: idMeta.name_id, description_id: idMeta.description_id });
      }
    }
  }

  // 5. Delivery time slots
  if ((await FloristDeliverySlot.count()) === 0) {
    await FloristDeliverySlot.bulkCreate([
      { slot_label: 'Pagi / Morning (09:00 - 12:00)', start_time: '09:00', end_time: '12:00', max_capacity: 6, is_active: true },
      { slot_label: 'Siang / Afternoon (13:00 - 16:00)', start_time: '13:00', end_time: '16:00', max_capacity: 6, is_active: true },
      { slot_label: 'Sore / Evening (16:00 - 19:00)', start_time: '16:00', end_time: '19:00', max_capacity: 4, is_active: true },
    ]);
  }

  // 6. Sample upcoming blocked date (+14 days)
  if ((await FloristBlockedDate.count()) === 0) {
    const holiday = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    await FloristBlockedDate.findOrCreate({
      where: { blocked_date: holiday },
      defaults: { reason: 'Hari Perawatan Studio Bulanan' },
    });
  }

  // 7. Testimonials + bilingual EN backfill
  if ((await FloristTestimonial.count()) === 0) {
    await FloristTestimonial.bulkCreate([
      {
        customer_name: 'Clarissa Tan',
        occasion: 'Buket Ulang Tahun',
        occasion_en: 'Birthday Bouquet',
        quote: 'Kotak mawar merah mudanya tiba segar tepat waktu. Melihat foto bukti pengiriman langsung di halaman pesanan bikin hati tenang!',
        quote_en: 'The Blush Pink Rose Hatbox arrived fresh and right on schedule. Seeing the delivery proof photo on my order page made the surprise so reassuring!',
        rating: 5,
        is_active: true,
      },
      {
        customer_name: 'Dimas Pratama',
        occasion: 'Mawar Hari Jadi',
        occasion_en: 'Anniversary Roses',
        quote: 'Pesan dua minggu sebelumnya dan bayar mudah via QRIS. Istri saya bilang ini mawar paling harum yang pernah ia terima.',
        quote_en: 'Ordered two weeks in advance and paid easily via QRIS. My wife said they were the most fragrant roses she has ever received.',
        rating: 5,
        is_active: true,
      },
      {
        customer_name: 'Nadia Kusuma',
        occasion: 'Hadiah Kelahiran Bayi',
        occasion_en: 'New Baby Gift',
        quote: 'Bloom & Co. merapikan kartu ucapan dan pita dengan sangat teliti. Komunikasi WhatsApp cepat dan kualitasnya benar-benar premium.',
        quote_en: 'Bloom & Co. handled the gift card and ribbon with so much care. Effortless WhatsApp communication and genuinely premium quality.',
        rating: 5,
        is_active: true,
      },
    ]);
  } else {
    const existingTests = await FloristTestimonial.findAll();
    const enMap = {
      'Clarissa Tan': {
        occasion_en: 'Birthday Bouquet',
        quote_en: 'The Blush Pink Rose Hatbox arrived fresh and right on schedule. Seeing the delivery proof photo on my order page made the surprise so reassuring!',
      },
      'Dimas Pratama': {
        occasion_en: 'Anniversary Roses',
        quote_en: 'Ordered two weeks in advance and paid easily via QRIS. My wife said they were the most fragrant roses she has ever received.',
      },
      'Nadia Kusuma': {
        occasion_en: 'New Baby Gift',
        quote_en: 'Bloom & Co. handled the gift card and ribbon with so much care. Effortless WhatsApp communication and genuinely premium quality.',
      },
    };
    for (const row of existingTests) {
      if (!row.quote_en && enMap[row.customer_name]) {
        await row.update(enMap[row.customer_name]);
      }
    }
  }

  // 7b. Seed system custom menu 'Tentang' (non-deletable, migrates existing about_* settings)
  const existingAboutMenu = await FloristCustomMenu.findOne({ where: { slug: 'tentang' } });
  if (!existingAboutMenu) {
    const sRow = await FloristSetting.findOne();
    await FloristCustomMenu.create({
      slug: 'tentang',
      menu_label_id: 'Tentang',
      menu_label_en: 'Our Story',
      kicker_id: sRow?.about_kicker_id || 'Cerita Kami',
      kicker_en: sRow?.about_kicker || 'Our Story',
      title_id: sRow?.about_title_id || 'Dirangkai dengan Tangan, Dikirim dengan Hati',
      title_en: sRow?.about_title || 'Crafted by Hand, Delivered with Heart',
      body_id:
        sRow?.about_body_id ||
        'Bloom & Co. adalah studio florist independen yang merangkai setiap buket secara segar setiap pagi. Pesan lebih awal untuk tanggal spesial Anda, bayar mudah via QRIS, dan dapatkan foto bukti pengiriman asli di halaman pesanan.',
      body_en:
        sRow?.about_body ||
        'Bloom & Co. is an independent single-store florist studio dedicated to turning milestones into lasting floral memories. Every bouquet is arranged fresh each morning, paid easily via QRIS, and photographed upon delivery.',
      image_url: sRow?.about_image || '/assets/ecomflorist1/prod-white-lilies.jpg',
      show_cta: true,
      cta_label_id: 'Lihat Katalog',
      cta_label_en: 'Browse Catalog',
      cta_target: 'shop',
      sort_order: 1,
      is_system: true,
      is_active: true,
    });
  } else if (!existingAboutMenu.cta_label_id) {
    await existingAboutMenu.update({
      show_cta: true,
      cta_label_id: 'Lihat Katalog',
      cta_label_en: 'Browse Catalog',
      cta_target: 'shop',
    });
  }

  // 7c. Ensure independent per-template Pengaturan Toko (settings, testimonials, custom_menus) for ecomflorist2..5
  const baseSettingsRow = await FloristSetting.findOne({ where: { site_slug: 'ecomflorist1' } });
  const baseMenuRow = await FloristCustomMenu.findOne({ where: { site_slug: 'ecomflorist1', slug: 'tentang' } });
  const baseTests = await FloristTestimonial.findAll({ where: { site_slug: 'ecomflorist1' }, order: [['id', 'ASC']] });

  const SITE_PRESETS = [
    {
      site_slug: 'ecomflorist2',
      store_name: 'Verdure Atelier',
      store_tagline: 'BOTANICAL ATELIER',
      hero_image: '/assets/ecomflorist1/prod-red-roses.jpg',
      theme_primary: '#18221B',
      theme_accent: '#C9A96E',
      theme_accent_deep: '#C9A96E',
      theme_bg: '#111A14',
      theme_hero_accent: '#C9A96E',
    },
    {
      site_slug: 'ecomflorist3',
      store_name: 'Petal Pop',
      store_tagline: 'MODERN BOUQUET BOUTIQUE',
      hero_image: '/assets/ecomflorist1/prod-pastel-tulips.jpg',
      theme_primary: '#E85D75',
      theme_accent: '#FFE0E6',
      theme_accent_deep: '#2D8A5E',
      theme_bg: '#FFFBF2',
      theme_hero_accent: '#2D8A5E',
    },
    {
      site_slug: 'ecomflorist4',
      store_name: 'Kobo Hanaya',
      store_tagline: 'HANAYA STUDIO',
      hero_image: '/assets/ecomflorist1/prod-white-lilies.jpg',
      theme_primary: '#1E1E1B',
      theme_accent: '#EAE7E0',
      theme_accent_deep: '#9C6644',
      theme_bg: '#FAF9F6',
      theme_hero_accent: '#9C6644',
    },
    {
      site_slug: 'ecomflorist5',
      store_name: 'La Maison Flora',
      store_tagline: 'PARISIAN FLORIST',
      hero_image: '/assets/ecomflorist1/prod-orchid-elegance.jpg',
      theme_primary: '#5A1F33',
      theme_accent: '#F4EAE4',
      theme_accent_deep: '#B08D57',
      theme_bg: '#FFFEFC',
      theme_hero_accent: '#D4B47A',
    },
  ];

  for (const preset of SITE_PRESETS) {
    const existingSet = await FloristSetting.findOne({ where: { site_slug: preset.site_slug } });
    if (!existingSet) {
      const baseData = baseSettingsRow ? baseSettingsRow.toJSON() : {};
      delete baseData.id;
      delete baseData.created_at;
      delete baseData.updated_at;
      delete baseData.createdAt;
      delete baseData.updatedAt;
      await FloristSetting.create({
        ...baseData,
        site_slug: preset.site_slug,
        store_name: preset.store_name,
        store_tagline: preset.store_tagline,
        hero_image: preset.hero_image,
        theme_primary: preset.theme_primary,
        theme_accent: preset.theme_accent,
        theme_accent_deep: preset.theme_accent_deep,
        theme_bg: preset.theme_bg,
        theme_hero_accent: preset.theme_hero_accent,
        qris_account_name: `${preset.store_name} Studio`,
      });
    } else if (
      preset.site_slug === 'ecomflorist4' &&
      (String(existingSet.store_name || '').includes('?') || String(existingSet.store_tagline || '').includes('?'))
    ) {
      await existingSet.update({
        store_name: preset.store_name,
        store_tagline: preset.store_tagline,
        qris_account_name: `${preset.store_name} Studio`,
      });
    }

    const existingMenuCount = await FloristCustomMenu.count({ where: { site_slug: preset.site_slug } });
    if (existingMenuCount === 0 && baseMenuRow) {
      const mData = baseMenuRow.toJSON();
      delete mData.id;
      delete mData.created_at;
      delete mData.updated_at;
      delete mData.createdAt;
      delete mData.updatedAt;
      await FloristCustomMenu.create({
        ...mData,
        site_slug: preset.site_slug,
        slug: 'tentang',
        is_system: true,
      });
    }

    const existingTestCount = await FloristTestimonial.count({ where: { site_slug: preset.site_slug } });
    if (existingTestCount === 0 && baseTests.length > 0) {
      await FloristTestimonial.bulkCreate(
        baseTests.map((bt) => {
          const td = bt.toJSON();
          return {
            site_slug: preset.site_slug,
            customer_name: td.customer_name,
            occasion: td.occasion,
            occasion_en: td.occasion_en,
            quote: td.quote,
            quote_en: td.quote_en,
            rating: td.rating,
            is_active: td.is_active,
          };
        })
      );
    }
  }

  // 8. Register `ecomflorist1` inside main jalintech templates catalog
  const existingTpl = await Template.findOne({ where: { slug: 'ecomflorist1' } });
  if (!existingTpl) {
    const ecomCat =
      (await Category.findOne({ where: { slug: 'ecommerce' } })) ||
      (await Category.findOne({ order: [['id', 'ASC']] }));
    if (ecomCat) {
      const created = await Template.create({
        category_id: ecomCat.id,
        name: 'ecomflorist1',
        slug: 'ecomflorist1',
        short_description:
          'Website toko bunga online single-store dwibahasa (ID/EN) lengkap dengan katalog buket, penjadwalan tanggal & slot kirim, pembayaran QRIS + upload bukti bayar, tracking order, foto bukti kirim, sosial media, WhatsApp, dan admin dashboard.',
        full_description:
          'Dirancang khusus untuk bisnis florist independen (single-store, bukan marketplace) dengan dukungan dwibahasa Indonesia (default) dan Inggris. Pelanggan dapat menjelajahi buket & hampers bunga, registrasi/login cepat dengan nomor HP, memilih tanggal & slot pengiriman beberapa minggu ke depan, membayar lewat QRIS dan mengunggah bukti pembayaran, memantau status order 6 tahap, melihat foto bukti pengiriman dari pemilik, serta menghubungi studio via WhatsApp.',
        starting_price: 599000,
        demo_route: '/demo/ecomflorist1',
        cover_image: '/assets/ecomflorist1/hero-banner.jpg',
        tech_stack: ['React', 'Tailwind CSS', 'Express.js REST API', 'Bilingual ID/EN', 'QRIS & MySQL Admin'],
        pages_included: [
          'Homepage & Best Sellers (ID/EN)',
          'Katalog Filter & Detail Produk',
          'Keranjang & Booking Jadwal Kirim',
          'Pembayaran QRIS & Upload Bukti',
          'Tracking Order & Bukti Pengiriman',
          'Dashboard Admin Owner Lengkap',
        ],
        responsive_support: true,
        popularity_score: 105,
        is_featured: true,
        is_published: true,
      });

      const feats = [
        'Dwibahasa Indonesia (default) & Inggris (ID | EN) termasuk nama & deskripsi bunga',
        'Booking jadwal kirim masa depan dengan batas kapasitas slot & tanggal libur toko',
        'Pembayaran QRIS manual dengan upload & verifikasi bukti bayar oleh pemilik',
        'Tracking 6 status, upload foto bukti kirim, sosial media resmi & WhatsApp pre-filled',
        'Panel admin Bahasa Indonesia dengan nama produk ID (EN), kalender & export CSV',
      ];
      for (let i = 0; i < feats.length; i++) {
        await TemplateFeature.create({ template_id: created.id, feature_text: feats[i], sort_order: i });
      }
    }
  }

  // 8b. Register `ecomflorist2`..`ecomflorist5` with distinct UI/UX concepts
  const extraFloristTemplates = [
    {
      slug: 'ecomflorist2',
      name: 'ecomflorist2',
      cover_image: '/assets/ecomflorist1/prod-red-roses.jpg',
      popularity_score: 104,
      short_description:
        'Template toko bunga mewah bernuansa Dark Botanical Luxury (obsidian & emas antik) dengan hero split dramatis, mosaik momen asimetris, dan fitur lengkap QRIS + booking jadwal kirim.',
      full_description:
        'Verdure Atelier (ecomflorist2) menghadirkan pengalaman belanja florist premium bergaya Dark Botanical Luxury. Memadukan latar hijau-obsidian gelap, garis tipis emas antik, tipografi serif editorial, mosaik kategori momen, serta seluruh fitur e-commerce florist dwibahasa (ID/EN), booking jadwal kirim, pembayaran QRIS, tracking 6 status, dan admin panel Bahasa Indonesia.',
      tech_stack: ['React', 'Tailwind CSS', 'Dark Botanical Luxury', 'Bilingual ID/EN', 'QRIS & MySQL Admin'],
    },
    {
      slug: 'ecomflorist3',
      name: 'ecomflorist3',
      cover_image: '/assets/ecomflorist1/prod-pastel-tulips.jpg',
      popularity_score: 103,
      short_description:
        'Template toko bunga modern ceria (Playful Bold Neo-Editorial) dengan ticker marquee, hero bento penuh warna, stiker badge, chip kategori geser, dan checkout QRIS lengkap.',
      full_description:
        'Petal Pop (ecomflorist3) dirancang untuk brand florist kekinian & Gen-Z yang energik. Dilengkapi palet krem mentega, coral berry, dan marigold, kartu bersudut bulat tebal dengan offset shadow taktil, chip kategori berwarna-warni, serta seluruh fitur toko bunga dwibahasa (ID/EN), booking tanggal & slot, pembayaran QRIS, dan admin panel lengkap.',
      tech_stack: ['React', 'Tailwind CSS', 'Playful Neo-Editorial', 'Bilingual ID/EN', 'QRIS & MySQL Admin'],
    },
    {
      slug: 'ecomflorist4',
      name: 'ecomflorist4',
      cover_image: '/assets/ecomflorist1/prod-white-lilies.jpg',
      popularity_score: 102,
      short_description:
        'Template toko bunga bergaya Japanese Minimalist Zen (wabi-sabi) dengan ruang putih lega, garis tipis arsitektural, tipografi tenang, galeri bernomor, dan sistem booking + QRIS lengkap.',
      full_description:
        'Kōbō Hanaya (ecomflorist4) menawarkan estetika studio bunga Jepang yang hening dan refined. Memakai palet kertas beras putih, batu hangat, tinta sumi, dan aksen terakota lembut, lengkap dengan header masthead simetris, galeri koleksi bernomor, section filosofi bersih, dwibahasa ID/EN, booking jadwal kirim, pembayaran QRIS, dan dashboard admin.',
      tech_stack: ['React', 'Tailwind CSS', 'Japanese Minimalist Zen', 'Bilingual ID/EN', 'QRIS & MySQL Admin'],
    },
    {
      slug: 'ecomflorist5',
      name: 'ecomflorist5',
      cover_image: '/assets/ecomflorist1/prod-orchid-elegance.jpg',
      popularity_score: 101,
      short_description:
        'Template toko bunga Parisian Express (burgundy & champagne gold) dengan pencarian live di header, hero 3 kartu sorotan, story avatar momen, tab katalog interaktif, dan mini-cart melayang.',
      full_description:
        'La Maison Flora (ecomflorist5) menggabungkan keanggunan klasik Paris dengan kecepatan navigasi bergaya marketplace modern. Dilengkapi kolom pencarian produk langsung di header, kartu highlight di sisi hero, avatar bulat momen, tab filter produk interaktif di beranda, mini-cart melayang di bagian bawah, serta seluruh fitur booking, QRIS, tracking, dan admin.',
      tech_stack: ['React', 'Tailwind CSS', 'Parisian Express UI', 'Bilingual ID/EN', 'QRIS & MySQL Admin'],
    },
  ];

  const ecomCatExtra =
    (await Category.findOne({ where: { slug: 'ecommerce' } })) ||
    (await Category.findOne({ order: [['id', 'ASC']] }));

  if (ecomCatExtra) {
    const sharedFeats = [
      'Terhubung ke backend, database, QRIS, booking & admin ecomflorist',
      'Dwibahasa Indonesia (default) & Inggris (ID | EN)',
      'Booking jadwal kirim masa depan dengan batas kapasitas slot & libur toko',
      'Pembayaran QRIS manual, tracking 6 status & foto bukti kirim',
      'Responsif penuh desktop & mobile dengan tombol WhatsApp pre-filled',
    ];
    for (const def of extraFloristTemplates) {
      const exists = await Template.findOne({ where: { slug: def.slug } });
      if (exists) continue;
      const created = await Template.create({
        category_id: ecomCatExtra.id,
        name: def.name,
        slug: def.slug,
        short_description: def.short_description,
        full_description: def.full_description,
        starting_price: 599000,
        demo_route: `/demo/${def.slug}`,
        cover_image: def.cover_image,
        tech_stack: def.tech_stack,
        pages_included: [
          'Homepage & Best Sellers (ID/EN)',
          'Katalog Filter & Detail Produk',
          'Keranjang & Booking Jadwal Kirim',
          'Pembayaran QRIS & Upload Bukti',
          'Tracking Order & Bukti Pengiriman',
          'Dashboard Admin Owner Lengkap',
        ],
        responsive_support: true,
        popularity_score: def.popularity_score,
        is_featured: true,
        is_published: true,
      });
      for (let i = 0; i < sharedFeats.length; i++) {
        await TemplateFeature.create({ template_id: created.id, feature_text: sharedFeats[i], sort_order: i });
      }
    }
  }

  console.log('[Florist] Schema, bilingual fields & social media verified automatically.');
}

function ensureFloristReady() {
  if (!initPromise) {
    initPromise = runBootstrap().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

module.exports = { ensureFloristReady };
