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
  await ensureColumnRaw('florist_settings', 'frame_config_json', 'TEXT NULL');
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

  // 1c. Bungapapan1 & multi-catalog isolation columns (100% backwards-compatible)
  await ensureColumnRaw('florist_settings', 'bank_accounts_json', 'TEXT NULL');
  await ensureColumnRaw('florist_settings', 'delivery_zones_json', 'TEXT NULL');
  await ensureColumnRaw('florist_settings', 'transparency_note_id', 'TEXT NULL');
  await ensureColumnRaw('florist_settings', 'transparency_note_en', 'TEXT NULL');
  await ensureColumnRaw('florist_settings', 'pickup_fee_note_id', 'VARCHAR(240) NULL');
  await ensureColumnRaw('florist_settings', 'pickup_fee_note_en', 'VARCHAR(240) NULL');

  await ensureColumnRaw('florist_categories', 'site_slug', "VARCHAR(40) NOT NULL DEFAULT 'ecomflorist'");
  await ensureColumnRaw('florist_products', 'site_slug', "VARCHAR(40) NOT NULL DEFAULT 'ecomflorist'");
  await ensureColumnRaw('florist_products', 'size_spec', 'VARCHAR(80) NULL');
  await ensureColumnRaw('florist_products', 'material_type', 'VARCHAR(100) NULL');
  await ensureColumnRaw('florist_products', 'lead_time_hours', 'INT NULL');
  await ensureColumnRaw('florist_products', 'price_includes_note', 'VARCHAR(240) NULL');
  await ensureColumnRaw('florist_delivery_slots', 'site_slug', "VARCHAR(40) NOT NULL DEFAULT 'ecomflorist'");
  await ensureColumnRaw('florist_blocked_dates', 'site_slug', "VARCHAR(40) NOT NULL DEFAULT 'ecomflorist'");

  await ensureColumnRaw('florist_orders', 'site_slug', "VARCHAR(40) NOT NULL DEFAULT 'ecomflorist'");
  await ensureColumnRaw('florist_orders', 'is_guest', 'TINYINT(1) NOT NULL DEFAULT 0');
  await ensureColumnRaw('florist_orders', 'guest_name', 'VARCHAR(120) NULL');
  await ensureColumnRaw('florist_orders', 'guest_phone', 'VARCHAR(30) NULL');
  await ensureColumnRaw('florist_orders', 'payment_method', "VARCHAR(40) NULL DEFAULT 'QRIS'");
  await ensureColumnRaw('florist_orders', 'delivery_zone_label', 'VARCHAR(140) NULL');
  await ensureColumnRaw('florist_orders', 'venue_name', 'VARCHAR(180) NULL');
  await ensureColumnRaw('florist_orders', 'board_title', 'VARCHAR(120) NULL');
  await ensureColumnRaw('florist_orders', 'board_recipient', 'VARCHAR(180) NULL');
  await ensureColumnRaw('florist_orders', 'board_sender', 'VARCHAR(180) NULL');
  await ensureColumnRaw('florist_orders', 'board_notes', 'TEXT NULL');
  await ensureColumnRaw('florist_orders', 'board_logo_path', 'VARCHAR(255) NULL');
  await ensureColumnRaw('florist_orders', 'pre_delivery_photo_path', 'VARCHAR(255) NULL');

  await ensureColumnRaw('florist_order_items', 'size_spec', 'VARCHAR(80) NULL');
  await ensureColumnRaw('florist_order_items', 'board_title', 'VARCHAR(120) NULL');
  await ensureColumnRaw('florist_order_items', 'board_recipient', 'VARCHAR(180) NULL');
  await ensureColumnRaw('florist_order_items', 'board_sender', 'VARCHAR(180) NULL');

  // Allow guest checkout (nullable customer_id) on florist_orders
  try {
    await sequelize.query('ALTER TABLE `florist_orders` MODIFY COLUMN `customer_id` INT NULL');
  } catch (err) {
    console.warn('[Florist] customer_id nullable warning:', err.message);
  }

  // Convert single-column unique indexes to composite (site_slug, col) so bungapapan1 is isolated
  const compositeTargets = [
    { table: 'florist_categories', col: 'slug', idxName: 'uniq_florist_cat_site_slug' },
    { table: 'florist_products', col: 'slug', idxName: 'uniq_florist_prod_site_slug' },
    { table: 'florist_blocked_dates', col: 'blocked_date', idxName: 'uniq_florist_block_site_date' },
  ];
  for (const tgt of compositeTargets) {
    try {
      const idxRows = await sequelize.query(
        'SELECT DISTINCT INDEX_NAME, GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS cols FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND NON_UNIQUE = 0 AND INDEX_NAME != \'PRIMARY\' GROUP BY INDEX_NAME',
        { replacements: { table: tgt.table }, type: sequelize.QueryTypes.SELECT }
      );
      for (const idx of idxRows) {
        if (String(idx.cols).toLowerCase() === tgt.col.toLowerCase()) {
          await sequelize.query(`ALTER TABLE \`${tgt.table}\` DROP INDEX \`${idx.INDEX_NAME}\``);
        }
      }
      const hasComposite = idxRows.some((idx) => String(idx.cols).toLowerCase() === `site_slug,${tgt.col.toLowerCase()}`);
      if (!hasComposite) {
        await sequelize.query(
          `ALTER TABLE \`${tgt.table}\` ADD UNIQUE INDEX \`${tgt.idxName}\` (\`site_slug\`, \`${tgt.col}\`)`
        );
      }
    } catch (err) {
      console.warn(`[Florist] Index adjustment warning on ${tgt.table}:`, err.message);
    }
  }

  await sequelize.query("UPDATE `florist_categories` SET `site_slug` = 'ecomflorist' WHERE `site_slug` IS NULL OR `site_slug` = ''");
  await sequelize.query("UPDATE `florist_products` SET `site_slug` = 'ecomflorist' WHERE `site_slug` IS NULL OR `site_slug` = ''");
  await sequelize.query("UPDATE `florist_delivery_slots` SET `site_slug` = 'ecomflorist' WHERE `site_slug` IS NULL OR `site_slug` = ''");
  await sequelize.query("UPDATE `florist_blocked_dates` SET `site_slug` = 'ecomflorist' WHERE `site_slug` IS NULL OR `site_slug` = ''");
  await sequelize.query("UPDATE `florist_orders` SET `site_slug` = 'ecomflorist' WHERE `site_slug` IS NULL OR `site_slug` = ''");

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

  // 4b. Ensure total 14 ecomflorist products (adds 4 additional bouquets/gifts even on existing DBs for 3-page pagination)
  {
    const ecomCatRowsExtra = await FloristCategory.findAll({ where: { site_slug: 'ecomflorist' } });
    const ecomCidExtra = Object.fromEntries(ecomCatRowsExtra.map((r) => [r.slug, r.id]));
    const ecomExtraFour = [
      {
        name: 'Sweet Peony Garden Bouquet',
        name_id: 'Buket Taman Peony Manis',
        slug: 'sweet-peony-garden-bouquet',
        category_id: ecomCidExtra['bouquets'],
        occasion_id: ecomCidExtra['love-romance'],
        description: 'Lush pastel peonies paired with blush garden roses and delicate ruscus wrapped in warm ivory linen paper.',
        description_id: 'Perpaduan bunga peony pastel lembut, mawar taman merah muda, dan daun ruscus segar berbalut kertas linen gading yang romantis.',
        price: 565000,
        stock: 11,
        images_json: ['/assets/ecomflorist1/prod-blush-roses.jpg', '/assets/ecomflorist1/prod-pastel-tulips.jpg'],
        is_featured: true,
        is_bestseller: false,
        rating: 4.9,
        review_count: 44,
      },
      {
        name: 'Velvet Crimson Rose Hatbox',
        name_id: 'Kotak Beludru Mawar Crimson',
        slug: 'velvet-crimson-rose-hatbox',
        category_id: ecomCidExtra['gift-boxes'],
        occasion_id: ecomCidExtra['anniversary'],
        description: 'Rich crimson Ecuadorian roses arranged in a deep velvet keepsake hatbox with subtle gold-foil ribbon.',
        description_id: 'Mawar merah crimson premium dirangkai padat dalam kotak beludru elegan dengan pita aksen emas untuk momen spesial.',
        price: 645000,
        stock: 8,
        images_json: ['/assets/ecomflorist1/prod-red-roses.jpg', '/assets/ecomflorist1/prod-gift-box.jpg'],
        is_featured: true,
        is_bestseller: false,
        rating: 5.0,
        review_count: 36,
      },
      {
        name: 'Golden Meadow Hand-Tied',
        name_id: 'Buket Padang Emas Elegan',
        slug: 'golden-meadow-hand-tied',
        category_id: ecomCidExtra['bouquets'],
        occasion_id: ecomCidExtra['congratulations'],
        description: 'Cheerful champagne and sunlit ivory blooms tied with natural sage eucalyptus for warm celebrations.',
        description_id: 'Rangkaian hangat bernuansa champagne dan putih gading dengan aksen eukaliptus segar untuk ucapan selamat & perayaan.',
        price: 440000,
        stock: 15,
        images_json: ['/assets/ecomflorist1/occ-congrats.jpg', '/assets/ecomflorist1/prod-white-lilies.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.8,
        review_count: 27,
      },
      {
        name: 'Nordic White Orchid Pot',
        name_id: 'Pot Anggrek Putih Nordik',
        slug: 'nordic-white-orchid-pot',
        category_id: ecomCidExtra['plants'],
        occasion_id: ecomCidExtra['new-baby'],
        description: 'Two-stem pure white Phalaenopsis orchid styled in a sleek matte Nordic ceramic pot with natural moss.',
        description_id: 'Anggrek bulan putih dua tangkai dalam pot keramik gaya Nordik minimalis berlapis lumut alami, awet berminggu-minggu.',
        price: 475000,
        stock: 10,
        images_json: ['/assets/ecomflorist1/prod-orchid-elegance.jpg', '/assets/ecomflorist1/prod-green-plant.jpg'],
        is_featured: true,
        is_bestseller: false,
        rating: 4.9,
        review_count: 33,
      },
    ];
    for (const p of ecomExtraFour) {
      if (!p.category_id) continue;
      await FloristProduct.findOrCreate({
        where: { slug: p.slug },
        defaults: { ...p, site_slug: 'ecomflorist', is_available: true, is_active: true },
      });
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
    {
      site_slug: 'ecomflorist6',
      store_name: 'GREENKVIT',
      store_tagline: 'FRESH BOTANICAL STUDIO',
      hero_image: '/assets/ecomflorist1/prod-white-lilies.jpg',
      theme_primary: '#2F6F4E',
      theme_accent: '#EEF5F0',
      theme_accent_deep: '#DC4C4C',
      theme_bg: '#FFFFFF',
      theme_hero_accent: '#2F6F4E',
    },
    {
      site_slug: 'ecomflorist7',
      store_name: 'RoyalBloom',
      store_tagline: 'FLOWER BOUTIQUE',
      hero_image: '/assets/ecomflorist1/prod-red-roses.jpg',
      theme_primary: '#7A1328',
      theme_accent: '#FCEEF0',
      theme_accent_deep: '#E6C16C',
      theme_bg: '#FDF9F8',
      theme_hero_accent: '#7A1328',
    },
    {
      site_slug: 'ecomflorist8',
      store_name: 'RoyalBloom',
      store_tagline: 'FLORIST & FLOWER BOARD',
      hero_image: '/assets/ecomflorist1/prod-red-roses.jpg',
      theme_primary: '#6E1025',
      theme_accent: '#F8E6E9',
      theme_accent_deep: '#D8AF63',
      theme_bg: '#FCF8F6',
      theme_hero_accent: '#6E1025',
    },
    {
      site_slug: 'ecomflorist9',
      store_name: 'BloomAura',
      store_tagline: 'FLORIST & FLOWER BOARD',
      hero_image: '/assets/ecomflorist1/prod-blush-roses.jpg',
      theme_primary: '#4F5E3C',
      theme_accent: '#F6E6E3',
      theme_accent_deep: '#C58F89',
      theme_bg: '#F9F6F0',
      theme_hero_accent: '#4F5E3C',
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
    {
      slug: 'ecomflorist6',
      name: 'ecomflorist6',
      cover_image: '/assets/ecomflorist1/prod-white-lilies.jpg',
      popularity_score: 100,
      short_description:
        'Template toko bunga bersih bernuansa Fresh Botanical Green & White (ala GREENKVIT) dengan strip kategori +, kartu promo badge -20%, buket terpopuler, dan admin lengkap.',
      full_description:
        'GREENKVIT (ecomflorist6) menampilkan desain e-commerce florist yang sangat bersih, lapang, dan modern dengan dominasi putih dan hijau botani. Dilengkapi strip 4 kategori dengan tombol +, penawaran spesial badge -20%, galeri buket terpopuler, pencarian cepat, toggle ID/EN, booking jadwal kirim, pembayaran QRIS, dan admin panel Bahasa Indonesia.',
      tech_stack: ['React', 'Tailwind CSS', 'Fresh Botanical UI', 'Bilingual ID/EN', 'QRIS & MySQL Admin'],
    },
    {
      slug: 'ecomflorist7',
      name: 'ecomflorist7',
      cover_image: '/assets/ecomflorist1/prod-red-roses.jpg',
      popularity_score: 99,
      short_description:
        'Template butik bunga romantis Crimson & Gold (ala RoyalBloom Boutique) dengan hero blush lembut, avatar kategori bulat, banner promo diskon 15%, carousel testimoni, dan WA sticky mobile.',
      full_description:
        'RoyalBloom Flower Boutique (ecomflorist7) menghadirkan nuansa romantis elegan dengan warna merah marun royal, blush pink, dan emas champagne. Dilengkapi pencarian di header, 5 avatar kategori bulat, banner promo lebar, grid Best Seller dengan harga coret, carousel testimoni pelanggan, footer marun mewah, dan sticky tombol WhatsApp di HP.',
      tech_stack: ['React', 'Tailwind CSS', 'Royal Crimson Boutique', 'Bilingual ID/EN', 'QRIS & MySQL Admin'],
    },
    {
      slug: 'ecomflorist8',
      name: 'ecomflorist8',
      cover_image: '/assets/bungapapan1/papan-wedding.jpg',
      popularity_score: 98,
      short_description:
        'Template hybrid Florist & Papan Bunga bernuansa Burgundy & Gold (RoyalBloom Dual-Focus) dengan 2 kartu split Bouquet/Papan Bunga, baris produk + kartu CTA marun tinggi, dan galeri pengiriman.',
      full_description:
        'RoyalBloom Florist & Flower Board (ecomflorist8) dirancang untuk toko bunga yang melayani buket segar sekaligus karangan papan bunga. Memadukan hero ganda, 2 kartu besar split Fresh Flower & Papan Bunga, 4 produk terlaris berdampingan dengan kartu CTA marun tinggi, testimoni carousel, galeri pengiriman, dan terhubung penuh ke admin ecomflorist.',
      tech_stack: ['React', 'Tailwind CSS', 'Dual Florist & Board', 'Bilingual ID/EN', 'QRIS & MySQL Admin'],
    },
    {
      slug: 'ecomflorist9',
      name: 'ecomflorist9',
      cover_image: '/assets/bungapapan1/papan-opening.jpg',
      popularity_score: 97,
      short_description:
        'Template hybrid Florist & Papan Bunga bernuansa Olive Sage & Warm Cream (BloomAura) dengan 2 kartu split, showcase produk + CTA krem hangat, banner "Mengapa Memilih Kami?", dan galeri pengiriman.',
      full_description:
        'BloomAura Florist & Flower Board (ecomflorist9) mengusung palet hijau zaitun lembut, krem hangat, dan blush peach yang elegan. Dilengkapi 2 kartu split Fresh Bouquet & Papan Bunga, baris produk asimetris dengan kartu CTA WhatsApp, banner keunggulan hijau zaitun, carousel testimoni, galeri pengiriman, serta terhubung ke admin ecomflorist yang sama.',
      tech_stack: ['React', 'Tailwind CSS', 'Olive Sage Dual UI', 'Bilingual ID/EN', 'QRIS & MySQL Admin'],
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

  // 8c. Seed isolated `bungapapan1` storefront (settings, categories, products, slots, testimonials, custom menus, template)
  const bpTrustItems = [
    {
      key: 'guest',
      enabled: true,
      icon: 'Sparkles',
      title_id: 'Pesan Tanpa Login',
      sub_id: 'Langsung checkout tanpa daftar akun',
      title_en: 'No Login Needed',
      sub_en: 'Order instantly as a guest',
    },
    {
      key: 'transparent',
      enabled: true,
      icon: 'ShieldCheck',
      title_id: 'Harga Final All-In',
      sub_id: 'Tanpa biaya tersembunyi setelah kirim',
      title_en: 'All-In Transparent Price',
      sub_en: 'Zero surprise fees after delivery',
    },
    {
      key: 'pickup',
      enabled: true,
      icon: 'Truck',
      title_id: 'Gratis Ambil Rangka',
      sub_id: 'Rangka diambil kembali tanpa biaya',
      title_en: 'Free Frame Pickup',
      sub_en: 'No extra teardown or pickup fee',
    },
    {
      key: 'proof',
      enabled: true,
      icon: 'Camera',
      title_id: '2 Foto Bukti Asli',
      sub_id: 'Foto jadi & foto terpasang di lokasi',
      title_en: 'Dual Proof Photos',
      sub_en: 'Workshop + on-site setup proof',
    },
  ];

  const bpBankAccounts = [
    { bank: 'BCA', account_number: '1234567890', account_name: 'PT Papan Kencana Flora', enabled: true },
    { bank: 'Mandiri', account_number: '1370001234567', account_name: 'PT Papan Kencana Flora', enabled: true },
    { bank: 'BRI', account_number: '012301001234509', account_name: 'PT Papan Kencana Flora', enabled: true },
  ];

  const bpDeliveryZones = [
    { key: 'pusat', label_id: 'Dalam Kota / Pusat', label_en: 'Central City', fee: 0, eta_id: '3 - 4 jam setelah bayar', eta_en: '3 - 4 hrs after payment' },
    { key: 'sekitar', label_id: 'Area Kota Sekitarnya', label_en: 'Greater Metro Area', fee: 50000, eta_id: '4 - 5 jam setelah bayar', eta_en: '4 - 5 hrs after payment' },
    { key: 'pinggiran', label_id: 'Pinggiran / Luar Kota Terdekat', label_en: 'Suburbs / Outskirts', fee: 100000, eta_id: '5 - 6 jam setelah bayar', eta_en: '5 - 6 hrs after payment' },
  ];

  const bpSocialLinks = {
    instagram: { enabled: true, url: 'https://instagram.com/papankencana.id' },
    facebook: { enabled: true, url: 'https://facebook.com/papankencana.id' },
    tiktok: { enabled: true, url: 'https://tiktok.com/@papankencana.id' },
    youtube: { enabled: false, url: '' },
    threads: { enabled: false, url: '' },
    pinterest: { enabled: false, url: '' },
    discord: { enabled: false, url: '' },
    x: { enabled: false, url: '' },
    linkedin: { enabled: false, url: '' },
  };

  if (!(await FloristSetting.findOne({ where: { site_slug: 'bungapapan1' } }))) {
    await FloristSetting.create({
      site_slug: 'bungapapan1',
      store_name: 'PapanKencana',
      store_tagline: 'KARANGAN BUNGA PAPAN RESMI',
      store_logo: null,
      store_address: 'Jl. Pangeran Antasari No. 88, Jakarta Selatan 12410',
      store_phone: '6281298765432',
      whatsapp_number: '6281298765432',
      store_email: 'order@papankencana.id',
      store_hours: 'Buka 24 Jam (Siaga Duka Cita & Acara Pagi)',
      currency_symbol: 'Rp',
      announcement_text: 'Pesan Tanpa Login | Harga Final All-In | Gratis Ongkir Dalam Kota & Gratis Ambil Rangka',
      announcement_text_en: 'No Login Required | All-In Final Price | Free Central Delivery & Frame Pickup',
      show_announcement: true,
      theme_primary: '#143628',
      theme_accent: '#EFE7D6',
      theme_accent_deep: '#C59B43',
      theme_bg: '#FBF9F5',
      theme_hero_accent: '#9E2A3B',
      trust_items_json: JSON.stringify(bpTrustItems),
      hero_image: '/assets/bungapapan1/hero-banner.jpg',
      hero_badge: 'OFFICIAL FLORAL BOARDS | ALL-IN TRANSPARENT PRICE',
      hero_badge_id: 'KARANGAN BUNGA PAPAN | HARGA ALL-IN TRANSPARAN',
      show_hero_badge: true,
      hero_title: 'Send Dignified',
      hero_title_id: 'Kirim Karangan Bunga Papan',
      hero_title_accent: 'Floral Boards Easily',
      hero_title_accent_id: 'Cepat, Mudah & Transparan',
      show_hero_title: true,
      hero_subtitle: 'Order in 2 minutes without creating an account. Fixed pricing upfront, free frame pickup, dual proof photos (before dispatch & on-site), zero extra fees after delivery.',
      hero_subtitle_id: 'Pesan dalam 2 menit tanpa login atau daftar akun. Harga & ongkir pasti di depan, gratis ambil rangka, dapat foto hasil jadi & foto terpasang di lokasi. Tanpa biaya tambahan setelah pengantaran.',
      show_hero_subtitle: true,
      about_image: '/assets/bungapapan1/papan-double-vip.jpg',
      about_kicker: 'About Our Workshop',
      about_kicker_id: 'Tentang Workshop Kami',
      about_title: 'Trusted by Families & Corporations',
      about_title_id: 'Dipercaya Keluarga & Korporasi Setiap Hari',
      about_body: 'PapanKencana is a dedicated floral board workshop specializing in Wedding, Grand Opening, Corporate Milestone, and Condolence boards. Every price shown includes custom lettering, sturdy framing, transparent zone delivery, and free frame collection after the event.',
      about_body_id: 'PapanKencana adalah workshop spesialis karangan bunga papan untuk Pernikahan, Grand Opening, Pelantikan, dan Duka Cita. Setiap harga sudah final (all-in) mencakup penulisan teks kustom, rangka kokoh, ongkir zona transparan, dan pengambilan rangka kembali secara gratis.',
      qris_image: '/assets/ecomflorist1/sample-qris.png',
      qris_account_name: 'PT Papan Kencana Flora',
      payment_instructions: '1. Bayar PERSIS sesuai Total Final yang tertera (tanpa biaya admin tersembunyi).\n2. Pilih QRIS atau Transfer Bank (BCA / Mandiri / BRI).\n3. Simpan bukti bayar lalu unggah di halaman Lacak Pesanan.\n4. Tim kami memverifikasi manual dan langsung memulai perangkaian papan.',
      delivery_fee: 0,
      free_delivery_min: 0,
      min_lead_days: 0,
      max_advance_days: 90,
      instagram_url: 'https://instagram.com/papankencana.id',
      tiktok_url: 'https://tiktok.com/@papankencana.id',
      facebook_url: 'https://facebook.com/papankencana.id',
      show_social_media: true,
      social_links_json: JSON.stringify(bpSocialLinks),
      bank_accounts_json: JSON.stringify(bpBankAccounts),
      delivery_zones_json: JSON.stringify(bpDeliveryZones),
      transparency_note_id: 'Harga yang Anda lihat saat checkout adalah Harga Final (Net). Sudah termasuk papan, penulisan nama & ucapan kustom, pemasangan logo (bila ada), ongkos kirim sesuai zona pilihan, dan pengambilan rangka setelah acara selesai. Tidak ada biaya bongkar, biaya malam tersembunyi, atau tagihan tambahan setelah pengantaran.',
      transparency_note_en: 'The total shown at checkout is your Final Net Price. It covers the board, custom lettering, optional logo placement, transparent zone delivery, and free frame pickup after the event. Zero teardown charges or surprise fees after delivery.',
      pickup_fee_note_id: 'Rp 0 (Gratis diambil kembali setelah acara)',
      pickup_fee_note_en: 'Rp 0 (Free collection after event)',
      seo_description: 'Pesan karangan bunga papan pernikahan, grand opening, selamat & sukses, dan duka cita tanpa login. Harga transparan all-in tanpa biaya tambahan setelah pengantaran.',
    });
  }

  // Bunga Papan categories & occasions
  const bpCats = [
    { name: 'Standard Boards', name_id: 'Papan Standar', slug: 'papan-standar', description: 'Classic 2x1.25m single floral board.', description_id: 'Ukuran ideal 2x1,25 m untuk ucapan personal & kantor.', image_url: '/assets/bungapapan1/papan-opening.jpg', type: 'category', sort_order: 1 },
    { name: 'Jumbo Boards', name_id: 'Papan Jumbo', slug: 'papan-jumbo', description: 'Spacious 2x1.5m rich floral border board.', description_id: 'Ukuran lega 2x1,5 m dengan rangkaian bunga lebih padat.', image_url: '/assets/bungapapan1/papan-wedding.jpg', type: 'category', sort_order: 2 },
    { name: 'Double / VIP Tandem', name_id: 'Papan Gandeng VIP', slug: 'papan-gandeng', description: 'Grand 4x1.5m tandem board for VIP presence.', description_id: 'Ukuran megah 4x1,5 m (gandeng 2 papan) untuk kesan eksklusif.', image_url: '/assets/bungapapan1/papan-double-vip.jpg', type: 'category', sort_order: 3 },
    { name: 'Acrylic / Rustic', name_id: 'Papan Akrilik & Rustik', slug: 'papan-akrilik', description: 'Modern frosted acrylic & dried flower easel.', description_id: 'Model modern akrilik & bunga kering untuk venue indoor/semi-outdoor.', image_url: '/assets/bungapapan1/papan-akrilik.jpg', type: 'category', sort_order: 4 },
    { name: 'Standing Flower', name_id: 'Standing Flower', slug: 'standing-flower', description: 'Tall luxury pedestal fresh flower arrangement.', description_id: 'Rangkaian bunga berdiri mewah dengan kaki besi emas.', image_url: '/assets/bungapapan1/standing-flower.jpg', type: 'category', sort_order: 5 },
    { name: 'Wedding', name_id: 'Pernikahan', slug: 'pernikahan', description: 'Happy Wedding boards in blush, maroon, and gold.', description_id: 'Ucapan Happy Wedding nuansa elegan romantis.', image_url: '/assets/bungapapan1/papan-wedding.jpg', type: 'occasion', sort_order: 1 },
    { name: 'Grand Opening', name_id: 'Grand Opening & Sukses', slug: 'grand-opening', description: 'Vibrant congratulations for new openings & milestones.', description_id: 'Selamat & Sukses peresmian toko, kantor, dan cabang baru.', image_url: '/assets/bungapapan1/papan-opening.jpg', type: 'occasion', sort_order: 2 },
    { name: 'Condolences', name_id: 'Duka Cita', slug: 'duka-cita', description: 'Serene white & navy sympathy boards dispatched swiftly.', description_id: 'Turut Berduka Cita bernuansa tenang, siap kirim cepat 24 jam.', image_url: '/assets/bungapapan1/papan-duka.jpg', type: 'occasion', sort_order: 3 },
    { name: 'Graduation & Inauguration', name_id: 'Pelantikan & Wisuda', slug: 'pelantikan-wisuda', description: 'Honor promotions, inaugurations, and graduations.', description_id: 'Apresiasi promosi jabatan, pelantikan, dan kelulusan.', image_url: '/assets/bungapapan1/papan-akrilik.jpg', type: 'occasion', sort_order: 4 },
    { name: 'Corporate Anniversary', name_id: 'HUT Perusahaan', slug: 'hut-perusahaan', description: 'Premium VIP boards for company milestones.', description_id: 'Papan resmi HUT & pencapaian korporasi.', image_url: '/assets/bungapapan1/papan-double-vip.jpg', type: 'occasion', sort_order: 5 },
  ];
  for (const c of bpCats) {
    await FloristCategory.findOrCreate({
      where: { site_slug: 'bungapapan1', slug: c.slug },
      defaults: { ...c, site_slug: 'bungapapan1', is_active: true },
    });
  }

  // Bunga Papan products
  if ((await FloristProduct.count({ where: { site_slug: 'bungapapan1' } })) === 0) {
    const bpCatRows = await FloristCategory.findAll({ where: { site_slug: 'bungapapan1' } });
    const bpCid = Object.fromEntries(bpCatRows.map((r) => [r.slug, r.id]));
    const bpProducts = [
      {
        name: 'Royal Maroon Wedding Board',
        name_id: 'Papan Happy Wedding Royal Maroon',
        slug: 'papan-wedding-royal-maroon',
        category_id: bpCid['papan-jumbo'],
        occasion_id: bpCid['pernikahan'],
        size_spec: '200 x 150 cm',
        material_type: 'Bunga Suyok Segar & Aksen Emas',
        lead_time_hours: 4,
        price_includes_note: 'Sudah termasuk teks kustom, rangka, & gratis ambil kembali',
        description: 'Luxurious 2x1.5m wedding floral board with blush pink, ivory white, and champagne gold flower clusters framing a refined deep maroon center panel.',
        description_id: 'Karangan bunga papan pernikahan ukuran 2x1,5 m dengan perpaduan bunga merah muda lembut, putih gading, dan emas di panel beludru maroon elegan. Harga sudah final termasuk teks ucapan kustom dan gratis pengambilan rangka setelah resepsi.',
        price: 650000,
        stock: 25,
        images_json: ['/assets/bungapapan1/papan-wedding.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 4.9,
        review_count: 142,
      },
      {
        name: 'Emerald Grand Opening Board',
        name_id: 'Papan Selamat & Sukses Emerald',
        slug: 'papan-grand-opening-emerald',
        category_id: bpCid['papan-standar'],
        occasion_id: bpCid['grand-opening'],
        size_spec: '200 x 125 cm',
        material_type: 'Bunga Segar Warna Cerah',
        lead_time_hours: 3,
        price_includes_note: 'Sudah termasuk teks kustom, rangka, & gratis ambil kembali',
        description: 'Vibrant orange, crimson, yellow, and white fresh blooms framing a deep emerald center panel to celebrate grand openings and business launches.',
        description_id: 'Papan ucapan Selamat & Sukses ukuran 2x1,25 m berwarna cerah merah, oranye, kuning, dan putih yang mencolok di depan toko/kantor. Cocok untuk Grand Opening & peresmian cabang baru.',
        price: 550000,
        stock: 30,
        images_json: ['/assets/bungapapan1/papan-opening.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 4.9,
        review_count: 118,
      },
      {
        name: 'Serene Navy Condolence Board',
        name_id: 'Papan Turut Berduka Cita Navy Putih',
        slug: 'papan-duka-cita-navy-putih',
        category_id: bpCid['papan-jumbo'],
        occasion_id: bpCid['duka-cita'],
        size_spec: '200 x 150 cm',
        material_type: 'Krisan Putih, Lili & Mawar Kuning Lembut',
        lead_time_hours: 3,
        price_includes_note: 'Prioritas kirim cepat | Gratis ambil rangka',
        description: 'Respectful condolence board in calm deep navy blue bordered with crisp white chrysanthemums, lilies, and pale yellow accents. Fast priority dispatch available.',
        description_id: 'Karangan bunga papan duka cita bernuansa tenang biru dongker & putih dengan krisan segar, lili putih, dan aksen kuning lembut. Prioritas produksi & pengiriman cepat 24 jam tanpa biaya lembur tersembunyi.',
        price: 600000,
        stock: 40,
        images_json: ['/assets/bungapapan1/papan-duka.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 5.0,
        review_count: 96,
      },
      {
        name: 'Grand Double VIP Tandem Board',
        name_id: 'Papan Gandeng VIP Double 4 Meter',
        slug: 'papan-gandeng-vip-double',
        category_id: bpCid['papan-gandeng'],
        occasion_id: bpCid['hut-perusahaan'],
        size_spec: '400 x 150 cm (Gandeng 2)',
        material_type: 'Full Bunga Suyok Segar Padat + Logo',
        lead_time_hours: 5,
        price_includes_note: 'Termasuk cetak logo perusahaan | Gratis ambil rangka',
        description: 'Extra-wide 4x1.5m tandem board designed for corporate directors, associations, and VIP events. Includes complimentary company logo placement.',
        description_id: 'Papan bunga gandeng megah ukuran 4x1,5 m yang paling menonjol di lobi hotel atau gedung acara. Ideal untuk direksi, asosiasi, dan instansi. Sudah termasuk penempatan logo perusahaan & rangka ganda.',
        price: 1650000,
        stock: 12,
        images_json: ['/assets/bungapapan1/papan-double-vip.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 5.0,
        review_count: 64,
      },
      {
        name: 'Modern Frosted Acrylic Rustic Board',
        name_id: 'Papan Bunga Akrilik Rustik Modern',
        slug: 'papan-akrilik-rustik-modern',
        category_id: bpCid['papan-akrilik'],
        occasion_id: bpCid['pelantikan-wisuda'],
        size_spec: '80 x 120 cm + Easel Emas',
        material_type: 'Akrilik Matte & Bunga Kering / Pampas',
        lead_time_hours: 4,
        price_includes_note: 'Sudah termasuk cetak stiker ucapan & easel besi emas',
        description: 'Contemporary frosted acrylic board on a gold metal easel with dried pampas, cream roses, and eucalyptus. Perfect for indoor cafes, malls, and hotel ballrooms.',
        description_id: 'Papan bunga modern berbahan akrilik matte di atas easel besi emas dengan hiasan pampas, mawar krem, dan eucalyptus. Cocok untuk venue indoor, mall, kafe, dan ballroom hotel.',
        price: 750000,
        stock: 18,
        images_json: ['/assets/bungapapan1/papan-akrilik.jpg'],
        is_featured: true,
        is_bestseller: true,
        rating: 4.9,
        review_count: 79,
      },
      {
        name: 'Luxury Gold Standing Flower',
        name_id: 'Standing Flower Lily & Rose Gold',
        slug: 'standing-flower-lily-gold',
        category_id: bpCid['standing-flower'],
        occasion_id: bpCid['grand-opening'],
        size_spec: 'Tinggi ~160 cm (Kaki Besi)',
        material_type: 'Lili Oriental, Mawar Champagne & Baby Breath',
        lead_time_hours: 3,
        price_includes_note: 'Termasuk kartu ucapan eksklusif & kaki standing',
        description: 'Tall fresh floral standing arrangement featuring white oriental lilies, champagne roses, and soft eucalyptus on a sleek gold pedestal.',
        description_id: 'Rangkaian standing flower tinggi ~160 cm berisi lili oriental putih, mawar champagne, dan eucalyptus di atas kaki besi emas mewah. Elegan diletakkan di pintu masuk acara atau lobi kantor.',
        price: 850000,
        stock: 15,
        images_json: ['/assets/bungapapan1/standing-flower.jpg'],
        is_featured: true,
        is_bestseller: false,
        rating: 4.9,
        review_count: 58,
      },
      {
        name: 'Classic Congratulatory Standard Board',
        name_id: 'Papan Ucapan Selamat Ekonomis',
        slug: 'papan-ucapan-selamat-ekonomis',
        category_id: bpCid['papan-standar'],
        occasion_id: bpCid['pelantikan-wisuda'],
        size_spec: '200 x 125 cm',
        material_type: 'Bunga Artificial Satin & Aksen Segar',
        lead_time_hours: 3,
        price_includes_note: 'All-in tanpa biaya tambahan | Rangka diambil gratis',
        description: 'Clean, bright, and budget-friendly 2x1.25m floral board for graduations, promotions, and openings with crisp legible lettering.',
        description_id: 'Pilihan rapi dan hemat ukuran 2x1,25 m untuk ucapan wisuda, promosi jabatan, atau pembukaan usaha dengan tulisan jelas dan warna cerah. Tanpa biaya tersembunyi.',
        price: 425000,
        stock: 35,
        images_json: ['/assets/bungapapan1/hero-banner.jpg', '/assets/bungapapan1/papan-opening.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.8,
        review_count: 84,
      },
      {
        name: 'Express Condolence Standard Board',
        name_id: 'Papan Duka Cita Standar Siaga Cepat',
        slug: 'papan-duka-cita-standar-cepat',
        category_id: bpCid['papan-standar'],
        occasion_id: bpCid['duka-cita'],
        size_spec: '200 x 125 cm',
        material_type: 'Bunga Krisan Putih & Hijau Tenang',
        lead_time_hours: 2,
        price_includes_note: 'Siap kirim 2-3 jam | Tanpa biaya tambahan',
        description: 'Promptly dispatched 2x1.25m white and navy condolence floral board, built with clean respectful composition and zero rush surcharges.',
        description_id: 'Papan turut berduka cita ukuran 2x1,25 m yang disiapkan cepat (2-3 jam) tanpa biaya kilat tersembunyi. Tampil sopan, rapi, dan tetap dilengkapi foto terpasang di lokasi.',
        price: 450000,
        stock: 40,
        images_json: ['/assets/bungapapan1/papan-duka.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.9,
        review_count: 71,
      },
    ];
    for (const p of bpProducts) {
      await FloristProduct.findOrCreate({
        where: { site_slug: 'bungapapan1', slug: p.slug },
        defaults: { ...p, site_slug: 'bungapapan1', is_available: true, is_active: true },
      });
    }
  }

  // Ensure total 14 bunga papan products (adds 6 additional models even on existing DBs for 3-page pagination)
  {
    const bpCatRowsExtra = await FloristCategory.findAll({ where: { site_slug: 'bungapapan1' } });
    const bpCidExtra = Object.fromEntries(bpCatRowsExtra.map((r) => [r.slug, r.id]));
    const bpExtraSix = [
      {
        name: 'Golden Champagne Wedding Jumbo',
        name_id: 'Papan Wedding Jumbo Gold Champagne',
        slug: 'papan-wedding-jumbo-gold-champagne',
        category_id: bpCidExtra['papan-jumbo'],
        occasion_id: bpCidExtra['pernikahan'],
        size_spec: '200 x 150 cm',
        material_type: 'Mawar Champagne, Krisan & Pita Emas',
        lead_time_hours: 4,
        price_includes_note: 'Termasuk teks kustom, rangka & ambil kembali gratis',
        description: 'Warm champagne gold and ivory floral board sized 2x1.5m for refined wedding receptions.',
        description_id: 'Papan pernikahan ukuran 2x1,5 m bernuansa champagne emas & putih gading yang anggun di pelataran gedung resepsi. Harga final all-in tanpa biaya tambahan.',
        price: 725000,
        stock: 22,
        images_json: ['/assets/bungapapan1/papan-wedding.jpg', '/assets/bungapapan1/hero-banner.jpg'],
        is_featured: true,
        is_bestseller: false,
        rating: 4.9,
        review_count: 54,
      },
      {
        name: 'Corporate Anniversary Executive Double',
        name_id: 'Papan Gandeng HUT Perusahaan Executive',
        slug: 'papan-gandeng-hut-perusahaan-executive',
        category_id: bpCidExtra['papan-gandeng'],
        occasion_id: bpCidExtra['hut-perusahaan'],
        size_spec: '400 x 150 cm (Gandeng 2)',
        material_type: 'Bunga Suyok Segar Padat & Aksen Gold',
        lead_time_hours: 5,
        price_includes_note: 'Termasuk logo perusahaan & ambil rangka gratis',
        description: 'Prestigious 4m tandem floral board crafted for corporate anniversaries and milestones.',
        description_id: 'Papan bunga gandeng 4 meter untuk ucapan HUT perusahaan, perbankan, dan instansi. Gratis pemasangan logo perusahaan serta pengambilan rangka.',
        price: 1850000,
        stock: 10,
        images_json: ['/assets/bungapapan1/papan-double-vip.jpg'],
        is_featured: true,
        is_bestseller: false,
        rating: 5.0,
        review_count: 38,
      },
      {
        name: 'Bright Opening Festive Standard',
        name_id: 'Papan Grand Opening Merah Emas',
        slug: 'papan-grand-opening-merah-emas',
        category_id: bpCidExtra['papan-standar'],
        occasion_id: bpCidExtra['grand-opening'],
        size_spec: '200 x 125 cm',
        material_type: 'Bunga Segar Warna Merah, Kuning & Putih',
        lead_time_hours: 3,
        price_includes_note: 'All-in tanpa biaya tambahan | Rangka diambil gratis',
        description: 'Eye-catching crimson and gold floral board built to stand out at retail launches and cafes.',
        description_id: 'Karangan bunga papan pembukaan toko & kafe ukuran 2x1,25 m dengan kombinasi merah-emas cerah. Harga nett tanpa biaya tersembunyi.',
        price: 525000,
        stock: 28,
        images_json: ['/assets/bungapapan1/papan-opening.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.8,
        review_count: 63,
      },
      {
        name: 'Minimalist White Acrylic Wedding Board',
        name_id: 'Papan Akrilik Putih Modern Wedding',
        slug: 'papan-akrilik-putih-modern-wedding',
        category_id: bpCidExtra['papan-akrilik'],
        occasion_id: bpCidExtra['pernikahan'],
        size_spec: '80 x 120 cm + Easel Emas',
        material_type: 'Akrilik Frosted, Mawar Putih & Pampas',
        lead_time_hours: 4,
        price_includes_note: 'Termasuk cetak stiker ucapan & easel besi gratis pinjam',
        description: 'Clean frosted acrylic board adorned with white roses and dried pampas for intimate indoor weddings.',
        description_id: 'Papan bunga akrilik putih bergaya minimalis untuk ballroom dan venue indoor. Sudah termasuk cetak ucapan serta peminjaman easel emas tanpa biaya tambahan.',
        price: 790000,
        stock: 16,
        images_json: ['/assets/bungapapan1/papan-akrilik.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.9,
        review_count: 47,
      },
      {
        name: 'Sympathy Standing Flower Ivory Lily',
        name_id: 'Standing Flower Duka Cita Lili Putih',
        slug: 'standing-flower-duka-cita-lili-putih',
        category_id: bpCidExtra['standing-flower'],
        occasion_id: bpCidExtra['duka-cita'],
        size_spec: 'Tinggi ~160 cm (Kaki Besi)',
        material_type: 'Lili Oriental Putih, Krisan & Eucalyptus',
        lead_time_hours: 3,
        price_includes_note: 'Prioritas kirim cepat | Kartu ucapan & kaki besi termasuk',
        description: 'Serene tall standing flower arrangement composed with white oriental lilies and greenery for condolences.',
        description_id: 'Rangkaian standing flower duka cita serba putih nan tenang untuk ruang persemayaman. Siap kirim cepat dengan foto bukti terpasang.',
        price: 825000,
        stock: 14,
        images_json: ['/assets/bungapapan1/standing-flower.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.9,
        review_count: 41,
      },
      {
        name: 'Graduation & Inauguration Jumbo Board',
        name_id: 'Papan Ucapan Pelantikan & Wisuda Jumbo',
        slug: 'papan-pelantikan-wisuda-jumbo',
        category_id: bpCidExtra['papan-jumbo'],
        occasion_id: bpCidExtra['pelantikan-wisuda'],
        size_spec: '200 x 150 cm',
        material_type: 'Bunga Suyok Segar & Aksen Pita Satin',
        lead_time_hours: 4,
        price_includes_note: 'All-in tanpa biaya tambahan | Rangka diambil gratis',
        description: 'Generous 2x1.5m floral board celebrating graduations, promotions, and official inaugurations.',
        description_id: 'Papan ukuran lega 2x1,5 m untuk ucapan selamat atas pelantikan jabatan, promosi, maupun wisuda. Sudah termasuk penulisan gelar lengkap dan gratis ambil rangka.',
        price: 625000,
        stock: 20,
        images_json: ['/assets/bungapapan1/hero-banner.jpg', '/assets/bungapapan1/papan-opening.jpg'],
        is_featured: false,
        is_bestseller: false,
        rating: 4.8,
        review_count: 49,
      },
    ];
    for (const p of bpExtraSix) {
      if (!p.category_id) continue;
      await FloristProduct.findOrCreate({
        where: { site_slug: 'bungapapan1', slug: p.slug },
        defaults: { ...p, site_slug: 'bungapapan1', is_available: true, is_active: true },
      });
    }
  }

  // Bunga Papan delivery slots (incl. early morning wedding & night condolence)
  if ((await FloristDeliverySlot.count({ where: { site_slug: 'bungapapan1' } })) === 0) {
    await FloristDeliverySlot.bulkCreate([
      { site_slug: 'bungapapan1', slot_label: 'Pagi / Acara Awal (07:00 - 10:00)', start_time: '07:00', end_time: '10:00', max_capacity: 8, is_active: true },
      { site_slug: 'bungapapan1', slot_label: 'Siang (10:00 - 14:00)', start_time: '10:00', end_time: '14:00', max_capacity: 8, is_active: true },
      { site_slug: 'bungapapan1', slot_label: 'Sore (14:00 - 18:00)', start_time: '14:00', end_time: '18:00', max_capacity: 8, is_active: true },
      { site_slug: 'bungapapan1', slot_label: 'Malam / Siaga Duka Cita (18:00 - 22:00)', start_time: '18:00', end_time: '22:00', max_capacity: 6, is_active: true },
    ]);
  }

  // Bunga Papan testimonials
  if ((await FloristTestimonial.count({ where: { site_slug: 'bungapapan1' } })) === 0) {
    await FloristTestimonial.bulkCreate([
      {
        site_slug: 'bungapapan1',
        customer_name: 'Hendra Wijaya - PT Sinar Mandiri',
        occasion: 'Papan Gandeng VIP Grand Opening',
        occasion_en: 'VIP Tandem Grand Opening Board',
        quote: 'Paling enak karena tidak perlu daftar akun segala. Langsung isi teks papan, lihat preview, bayar persis sesuai invoice tanpa biaya tambahan ambil rangka. Dapat foto jadi & foto terpasang di depan hotel!',
        quote_en: 'So convenient because no account signup is needed. We entered the board text, previewed it live, paid the exact invoice with zero pickup fee, and received both workshop and on-site photos!',
        rating: 5,
        is_active: true,
      },
      {
        site_slug: 'bungapapan1',
        customer_name: 'Rina Marlina',
        occasion: 'Papan Turut Berduka Cita',
        occasion_en: 'Condolence Floral Board',
        quote: 'Pesan mendadak malam hari dan tetap transparan, tidak ada biaya kilat tambahan. Dalam 3 jam papan sudah terpasang rapi di rumah duka lengkap dengan bukti fotonya.',
        quote_en: 'Ordered urgently in the evening with completely transparent pricing - zero rush surcharge. Within 3 hours it was neatly placed at the funeral home with photo proof.',
        rating: 5,
        is_active: true,
      },
      {
        site_slug: 'bungapapan1',
        customer_name: 'Budi Santoso - HRD Nusantara Tech',
        occasion: 'Papan Happy Wedding',
        occasion_en: 'Happy Wedding Board',
        quote: 'Tim admin perusahaan kami sangat terbantu dengan harga nett dan rincian ongkir zona yang jelas sejak awal. Sangat rapi untuk keperluan reimbursement kantor.',
        quote_en: 'Our corporate admin team loved the net pricing and upfront zone delivery breakdown. Clean and straightforward for company reimbursement.',
        rating: 5,
        is_active: true,
      },
    ]);
  }

  // Bunga Papan custom menus (system Tentang + editable Transparansi Harga)
  if ((await FloristCustomMenu.count({ where: { site_slug: 'bungapapan1' } })) === 0) {
    await FloristCustomMenu.create({
      site_slug: 'bungapapan1',
      slug: 'tentang',
      menu_label_id: 'Tentang',
      menu_label_en: 'About',
      kicker_id: 'Tentang PapanKencana',
      kicker_en: 'About PapanKencana',
      title_id: 'Workshop Bunga Papan Profesional & Transparan',
      title_en: 'Professional & Transparent Floral Board Workshop',
      body_id: 'PapanKencana melayani pemesanan karangan bunga papan untuk Pernikahan, Grand Opening, Pelantikan, HUT Perusahaan, dan Duka Cita.\n\nKami memahami kebutuhan pemesan cepat & korporasi: tidak perlu login/daftar akun, teks ucapan dapat dipreview langsung agar bebas salah ketik, harga sudah all-in (termasuk rangka, penulisan nama, dan pengambilan kembali gratis), serta Anda selalu menerima foto hasil jadi sebelum kirim dan foto bukti terpasang di lokasi.',
      body_en: 'PapanKencana crafts floral boards for Weddings, Grand Openings, Inaugurations, Corporate Milestones, and Condolences.\n\nDesigned for speed and trust: no account signup required, live board text preview to avoid typos, all-in transparent pricing including free frame collection, plus both workshop and on-site installation proof photos.',
      image_url: '/assets/bungapapan1/papan-double-vip.jpg',
      show_cta: true,
      cta_label_id: 'Lihat Katalog Papan',
      cta_label_en: 'Browse Boards',
      cta_target: 'shop',
      sort_order: 1,
      is_system: true,
      is_active: true,
    });
    await FloristCustomMenu.create({
      site_slug: 'bungapapan1',
      slug: 'transparansi',
      menu_label_id: 'Jaminan Harga',
      menu_label_en: 'Price Promise',
      kicker_id: '100% Tanpa Biaya Tersembunyi',
      kicker_en: 'Zero Hidden Fees',
      title_id: 'Komitmen Harga Final, Pembayaran Jelas & Antar Tepat Waktu',
      title_en: 'Final Net Price, Clear Payment & Reliable Delivery',
      body_id: '1. Harga Tertera = Harga Final (All-In)\nSudah termasuk papan bunga, rangka kayu/bambu, penulisan judul, nama penerima, nama pengirim, dan penempatan logo (untuk papan VIP/gandeng).\n\n2. Gratis Pengambilan / Bongkar Rangka (Rp 0)\nSetelah acara selesai, tim kami menjemput kembali rangka papan tanpa biaya tambahan kepada pemesan maupun tuan rumah.\n\n3. Ongkir Pasti Sesuai Zona Sejak Awal\nTarif pengiriman ditentukan sebelum checkout berdasarkan zona wilayah. Tidak ada tagihan tambahan setelah papan diantar.\n\n4. Bukti Ganda Sebelum & Sesudah Kirim\nAnda mendapatkan Foto Hasil Jadi dari workshop dan Foto Bukti Terpasang di lokasi langsung di halaman Lacak Pesanan.',
      body_en: '1. Displayed Price = Final All-In Price\nCovers the floral board, frame, custom headline, recipient, sender, and optional logo placement.\n\n2. Free Frame Pickup (Rp 0)\nWe collect the board frame after the event at no extra charge to you or the venue.\n\n3. Upfront Zone Delivery Rates\nDelivery cost is locked at checkout by zone. Zero extra invoices after drop-off.\n\n4. Dual Proof Photos\nReceive both a workshop completion photo and an on-site setup photo right on your tracking page.',
      image_url: '/assets/bungapapan1/papan-opening.jpg',
      show_cta: true,
      cta_label_id: 'Pesan Sekarang Tanpa Login',
      cta_label_en: 'Order Now (No Login)',
      cta_target: 'shop',
      sort_order: 2,
      is_system: false,
      is_active: true,
    });
  }

  // Register bungapapan1 inside main jalintech templates catalog
  if (ecomCatExtra && !(await Template.findOne({ where: { slug: 'bungapapan1' } }))) {
    const bpTpl = await Template.create({
      category_id: ecomCatExtra.id,
      name: 'bungapapan1',
      slug: 'bungapapan1',
      short_description:
        'Template website usaha karangan bunga papan ucapan (Wedding, Grand Opening, Duka Cita) dengan pemesanan super mudah tanpa login/daftar, preview teks papan live, harga final transparan, zona ongkir jelas, QRIS/Transfer, dan foto bukti terpasang di lokasi.',
      full_description:
        'Dirancang khusus untuk bisnis karangan bunga papan Indonesia. Berbeda dengan toko buket tangan/hampers, bungapapan1 menyediakan form teks papan wajib (Judul, Penerima/Acara, Pengirim, Logo Perusahaan) dengan live preview visual papan, checkout super cepat tanpa wajib login/daftar akun, rincian harga final all-in (termasuk rangka, teks, ongkir zona, & gratis ambil rangka kembali), pembayaran QRIS atau Transfer Bank, lacak pesanan tanpa login dengan 2 foto bukti (hasil jadi di workshop & terpasang di lokasi), serta admin dashboard Bahasa Indonesia lengkap.',
      starting_price: 599000,
      demo_route: '/demo/bungapapan1',
      cover_image: '/assets/bungapapan1/hero-banner.jpg',
      tech_stack: ['React', 'Tailwind CSS', 'Guest Checkout', 'Live Board Preview', 'QRIS & MySQL Admin'],
      pages_included: [
        'Beranda & Filter Acara (Wedding / Opening / Duka)',
        'Katalog Spesifikasi Ukuran & Harga All-In',
        'Checkout Cepat Tanpa Login + Live Preview Teks Papan',
        'Tabel Zona Ongkir & Jaminan Tanpa Biaya Tambahan',
        'Lacak Pesanan Tanpa Login + 2 Foto Bukti Kirim',
        'Dashboard Admin Pemilik + Bulk Import & Export CSV',
      ],
      responsive_support: true,
      popularity_score: 108,
      is_featured: true,
      is_published: true,
    });
    const bpFeats = [
      'Checkout super mudah tanpa wajib login/daftar akun + lacak pesanan cukup No. Order & No. WA',
      'Live preview teks papan (Judul, Penerima, Pengirim) & opsional upload logo perusahaan',
      'Harga 100% transparan all-in (zona ongkir pasti di awal, gratis ambil rangka Rp 0)',
      'Pembayaran QRIS & Transfer Bank + verifikasi manual & 2 foto bukti (hasil jadi & terpasang)',
      'Fitur lengkap admin: Bulk import Excel+ZIP, Custom Menu, Testimoni, Kalender Slot & Export CSV',
    ];
    for (let i = 0; i < bpFeats.length; i++) {
      await TemplateFeature.create({ template_id: bpTpl.id, feature_text: bpFeats[i], sort_order: i });
    }
  }

  // 8d. Seed isolated per-template settings/testimonials/custom menus & catalog entry for `bungapapan2` (Corporate Minimalist)
  const bp2TrustItems = [
    { key: 'guest', enabled: true, icon: 'Sparkles', title_id: 'Order Cepat Tanpa Akun', sub_id: 'Tanpa login atau registrasi ribet', title_en: 'No-Account Checkout', sub_en: 'Zero signup friction' },
    { key: 'net', enabled: true, icon: 'ShieldCheck', title_id: 'Invoice Nett All-In', sub_id: 'Tanpa biaya tambahan tersembunyi', title_en: 'Nett All-In Invoice', sub_en: 'Clear corporate billing' },
    { key: 'logo', enabled: true, icon: 'Award', title_id: 'Gratis Logo Perusahaan', sub_id: 'Cocok untuk direksi & instansi', title_en: 'Free Company Logo', sub_en: 'Ready for corporate orders' },
    { key: 'proof', enabled: true, icon: 'Camera', title_id: 'Laporan 2 Foto Bukti', sub_id: 'Workshop & terpasang di lokasi', title_en: 'Dual Proof Report', sub_en: 'Workshop + on-site photo' },
  ];

  const bp2SocialLinks = {
    instagram: { enabled: true, url: 'https://instagram.com/sentrapapan.id' },
    linkedin: { enabled: true, url: 'https://linkedin.com/company/sentrapapan' },
    facebook: { enabled: true, url: 'https://facebook.com/sentrapapan.id' },
    tiktok: { enabled: false, url: '' },
    youtube: { enabled: false, url: '' },
    threads: { enabled: false, url: '' },
    pinterest: { enabled: false, url: '' },
    discord: { enabled: false, url: '' },
    x: { enabled: false, url: '' },
  };

  if (!(await FloristSetting.findOne({ where: { site_slug: 'bungapapan2' } }))) {
    await FloristSetting.create({
      site_slug: 'bungapapan2',
      store_name: 'SentraPapan Executive',
      store_tagline: 'CORPORATE FLORAL BOARDS',
      store_logo: null,
      store_address: 'Gedung Graha Flora Lt. 1, Jl. TB Simatupang Kav. 22, Jakarta Selatan',
      store_phone: '6281199887766',
      whatsapp_number: '6281199887766',
      store_email: 'corporate@sentrapapan.id',
      store_hours: 'Layanan 24 Jam (Prioritas Korporasi & Duka Cita)',
      currency_symbol: 'Rp',
      announcement_text: 'Tanpa Login | Invoice Nett All-In | Gratis Pasang Logo Perusahaan & Ambil Rangka',
      announcement_text_en: 'No Login Required | Nett All-In Invoice | Free Company Logo & Frame Pickup',
      show_announcement: true,
      theme_primary: '#0F172A',
      theme_accent: '#E2E8F0',
      theme_accent_deep: '#1D4ED8',
      theme_bg: '#F8FAFC',
      theme_hero_accent: '#1D4ED8',
      trust_items_json: JSON.stringify(bp2TrustItems),
      hero_image: '/assets/bungapapan1/papan-double-vip.jpg',
      hero_badge: 'EXECUTIVE FLORAL BOARD SERVICE | ZERO HIDDEN FEES',
      hero_badge_id: 'LAYANAN BUNGA PAPAN KORPORAT & PERSONAL',
      show_hero_badge: true,
      hero_title: 'Executive Floral Boards',
      hero_title_id: 'Bunga Papan Profesional',
      hero_title_accent: 'Transparent & Effortless',
      hero_title_accent_id: 'Transparan, Cepat & Tanpa Login',
      show_hero_title: true,
      hero_subtitle: 'Built for busy teams and families. No registration required, live text preview, fixed zone delivery pricing, QRIS & bank transfer, zero extra fees after delivery.',
      hero_subtitle_id: 'Dirancang untuk admin perusahaan, HRD, dan keluarga yang butuh pemesanan rapi dan cepat. Tanpa daftar akun, preview teks papan live, ongkir zona pasti di depan, dan bebas biaya tambahan setelah pengantaran.',
      show_hero_subtitle: true,
      about_image: '/assets/bungapapan1/papan-akrilik.jpg',
      about_kicker: 'Corporate Standard',
      about_kicker_id: 'Standar Layanan Kami',
      about_title: 'Clean Pricing, Reliable Dispatch',
      about_title_id: 'Satu Harga Nett, Laporan Foto Lengkap',
      about_body: 'SentraPapan Executive streamlines floral board ordering with clean nett invoices, instant guest tracking, and dual proof photos (workshop completion & on-site placement).',
      about_body_id: 'SentraPapan Executive menghadirkan standar baru pemesanan karangan bunga papan: satu harga nett all-in untuk kemudahan reimbursement kantor, pelacakan tanpa login, dan laporan dua foto bukti asli.',
      qris_image: '/assets/ecomflorist1/sample-qris.png',
      qris_account_name: 'SentraPapan Executive',
      payment_instructions: '1. Transfer atau scan QRIS sesuai Total Final (tanpa biaya admin tambahan).\n2. Simpan bukti bayar dan unggah pada halaman Lacak Pesanan.\n3. Tim verifikasi manual langsung memproses antrean produksi & mengirimkan foto bukti.',
      delivery_fee: 0,
      free_delivery_min: 0,
      min_lead_days: 0,
      max_advance_days: 90,
      instagram_url: 'https://instagram.com/sentrapapan.id',
      facebook_url: 'https://facebook.com/sentrapapan.id',
      tiktok_url: '',
      show_social_media: true,
      social_links_json: JSON.stringify(bp2SocialLinks),
      bank_accounts_json: JSON.stringify(bpBankAccounts),
      delivery_zones_json: JSON.stringify(bpDeliveryZones),
      transparency_note_id: 'Seluruh harga di SentraPapan Executive bersifat final (Nett All-In): sudah termasuk rangka, penulisan teks ucapan & gelar, pemasangan logo perusahaan, ongkir zona pilihan, serta pengambilan rangka kembali secara gratis (Rp 0). Tidak ada tagihan tambahan setelah papan terpasang.',
      transparency_note_en: 'All prices at SentraPapan Executive are Final Nett All-In: covering frame, custom lettering, optional company logo, fixed zone delivery, and free frame collection (Rp 0). Zero post-delivery charges.',
      pickup_fee_note_id: 'Rp 0 (Gratis dijemput setelah acara)',
      pickup_fee_note_en: 'Rp 0 (Free pickup after event)',
      seo_description: 'Pesan karangan bunga papan korporat, grand opening, pernikahan & duka cita bergaya minimalis modern tanpa login. Harga nett transparan & bukti foto ganda.',
    });
  }

  if ((await FloristTestimonial.count({ where: { site_slug: 'bungapapan2' } })) === 0) {
    await FloristTestimonial.bulkCreate([
      {
        site_slug: 'bungapapan2',
        customer_name: 'Dian Pertiwi - Sekretaris Direksi',
        occasion: 'Papan Gandeng VIP & Akrilik',
        occasion_en: 'VIP Tandem & Acrylic Boards',
        quote: 'Tampilannya profesional, sangat cocok saat direksi minta kirim papan mendadak. Tidak perlu login, invoice nett jelas tanpa biaya bongkar, langsung beres dalam 5 menit.',
        quote_en: 'Professional look and fast workflow for urgent director requests. No login needed, clean nett invoice with zero teardown fees.',
        rating: 5,
        is_active: true,
      },
      {
        site_slug: 'bungapapan2',
        customer_name: 'Arief Rahman - Operations Manager',
        occasion: 'Grand Opening Cabang',
        occasion_en: 'Branch Grand Opening',
        quote: 'Sangat puas dengan dua foto bukti (hasil jadi di workshop & terpasang di depan gedung). Transparansi zona ongkirnya membuat approval keuangan sangat cepat.',
        quote_en: 'Loved receiving both workshop and on-site photos. Transparent delivery zone rates made finance approval effortless.',
        rating: 5,
        is_active: true,
      },
      {
        site_slug: 'bungapapan2',
        customer_name: 'Siska Wijaya',
        occasion: 'Duka Cita & Pernikahan',
        occasion_en: 'Condolences & Wedding',
        quote: 'Fitur preview teks papan sangat membantu menghindari salah ketik gelar nama. Proses antar tepat waktu dan benar-benar tidak ada biaya tambahan.',
        quote_en: 'Live board text preview helped prevent spelling errors on titles. On-time delivery with zero extra fees.',
        rating: 5,
        is_active: true,
      },
    ]);
  }

  if ((await FloristCustomMenu.count({ where: { site_slug: 'bungapapan2' } })) === 0) {
    await FloristCustomMenu.create({
      site_slug: 'bungapapan2',
      slug: 'tentang',
      menu_label_id: 'Tentang',
      menu_label_en: 'About',
      kicker_id: 'SentraPapan Executive',
      kicker_en: 'SentraPapan Executive',
      title_id: 'Mitra Bunga Papan Minimalis untuk Korporasi & Keluarga',
      title_en: 'Minimalist Floral Board Partner for Teams & Families',
      body_id: 'Kami menggabungkan kualitas rangkaian bunga papan resmi dengan pengalaman pemesanan modern yang serba jelas.\n\nCocok untuk tim HRD, sekretaris direksi, panitia acara, maupun keluarga yang menginginkan proses pemesanan tanpa login, nota harga nett transparan, dan kepastian foto bukti pengiriman di lokasi.',
      body_en: 'Combining dignified floral boards with a crisp modern ordering experience.\n\nIdeal for corporate admins, executives, and families seeking fast guest checkout, transparent nett invoices, and verified on-site photo proof.',
      image_url: '/assets/bungapapan1/papan-akrilik.jpg',
      show_cta: true,
      cta_label_id: 'Jelajahi Katalog',
      cta_label_en: 'Explore Boards',
      cta_target: 'shop',
      sort_order: 1,
      is_system: true,
      is_active: true,
    });
    await FloristCustomMenu.create({
      site_slug: 'bungapapan2',
      slug: 'standar-harga',
      menu_label_id: 'Standar Harga',
      menu_label_en: 'Nett Pricing',
      kicker_id: 'Transparansi Penuh',
      kicker_en: 'Full Transparency',
      title_id: 'Kebijakan Harga Nett & Pengantaran Tanpa Biaya Tambahan',
      title_en: 'Nett Pricing & Zero Post-Delivery Fee Policy',
      body_id: '1. Harga Katalog = Harga Final\nTidak ada markup tersembunyi untuk teks panjang standar, gelar, atau logo perusahaan.\n\n2. Tarif Zona Pengiriman Tetap\nDipilih langsung saat checkout sesuai area gedung/lokasi acara.\n\n3. Gratis Ambil / Bongkar Rangka (Rp 0)\nRangka dijemput kembali oleh tim kami setelah acara selesai tanpa biaya tambahan.',
      body_en: '1. Catalog Price = Final Price\nNo hidden markup for standard headlines, titles, or company logo.\n\n2. Fixed Delivery Zones\nChosen directly at checkout based on venue area.\n\n3. Free Frame Collection (Rp 0)\nWe collect the frame after the event at zero extra cost.',
      image_url: '/assets/bungapapan1/papan-double-vip.jpg',
      show_cta: true,
      cta_label_id: 'Pesan Tanpa Login',
      cta_label_en: 'Order Without Login',
      cta_target: 'shop',
      sort_order: 2,
      is_system: false,
      is_active: true,
    });
  }

  if (ecomCatExtra && !(await Template.findOne({ where: { slug: 'bungapapan2' } }))) {
    const bp2Tpl = await Template.create({
      category_id: ecomCatExtra.id,
      name: 'bungapapan2',
      slug: 'bungapapan2',
      short_description:
        'Template usaha karangan bunga papan bergaya Corporate Minimalist (Slate & Royal Blue) untuk HRD, direksi & keluarga dengan checkout cepat tanpa login, live preview teks papan, invoice nett transparan, dan laporan 2 foto bukti.',
      full_description:
        'SentraPapan Executive (bungapapan2) menawarkan tampilan korporat modern yang tajam, tenang, dan profesional. Terhubung dengan katalog, bulk import, slot pengiriman, QRIS/Transfer Bank, dan guest checkout bunga papan. Dilengkapi pengaturan toko, testimoni, dan menu custom terisolasi khusus bungapapan2.',
      starting_price: 599000,
      demo_route: '/demo/bungapapan2',
      cover_image: '/assets/bungapapan1/papan-double-vip.jpg',
      tech_stack: ['React', 'Tailwind CSS', 'Corporate Minimalist UI', 'Guest Checkout', 'QRIS & MySQL Admin'],
      pages_included: [
        'Beranda Executive & Filter Cepat',
        'Katalog Spesifikasi & Harga Nett All-In',
        'Checkout Cepat Tanpa Login + Live Preview Papan',
        'Matriks Zona Ongkir & Transparansi Rp 0',
        'Lacak Pesanan Tanpa Login + 2 Foto Bukti',
        'Dashboard Admin Pemilik Lengkap',
      ],
      responsive_support: true,
      popularity_score: 107,
      is_featured: true,
      is_published: true,
    });
    const bp2Feats = [
      'Gaya visual Corporate Minimalist (Midnight Slate & Royal Blue) untuk segmen kantor & VIP',
      'Checkout super cepat tanpa login/daftar akun + lacak pesanan cukup No. Order & No. WA',
      'Live preview teks papan & opsional upload logo perusahaan gratis',
      'Harga nett all-in transparan (zona ongkir pasti di awal, gratis ambil rangka Rp 0)',
      'Terisolasi per template: Pengaturan toko, rekening, zona ongkir, testimoni & menu custom sendiri',
    ];
    for (let i = 0; i < bp2Feats.length; i++) {
      await TemplateFeature.create({ template_id: bp2Tpl.id, feature_text: bp2Feats[i], sort_order: i });
    }
  }

  // 8e. Seed isolated per-template settings, testimonials, custom menus & catalog entries for bungapapan3..5
  const extraBungaPapanDefs = [
    {
      site_slug: 'bungapapan3',
      store_name: 'PapanExpress 24H',
      store_tagline: 'SIAGA CEPAT 2-3 JAM',
      store_address: 'Jl. Raya Fatmawati No. 19, Jakarta Selatan',
      store_phone: '6281355667788',
      whatsapp_number: '6281355667788',
      store_email: 'siaga@papanexpress.id',
      store_hours: 'Buka 24 Jam Nonstop (Termasuk Minggu & Libur)',
      announcement_text: 'Siap Kirim 2-3 Jam | Tanpa Login | Tanpa Biaya Kilat | Gratis Ambil Rangka',
      announcement_text_en: '2-3 Hr Dispatch | No Login | Zero Rush Fee | Free Frame Pickup',
      theme_primary: '#18181B',
      theme_accent: '#FFEDD5',
      theme_accent_deep: '#EA580C',
      theme_bg: '#F8F8F8',
      theme_hero_accent: '#EA580C',
      hero_image: '/assets/bungapapan1/papan-opening.jpg',
      hero_badge: '24H EXPRESS FLORAL BOARD DISPATCH',
      hero_badge_id: 'SIAGA 24 JAM - KIRIM CEPAT TANPA LOGIN',
      hero_title: 'Urgent Floral Boards',
      hero_title_id: 'Pesan Bunga Papan Cepat',
      hero_title_accent: 'Delivered in 2-3 Hours',
      hero_title_accent_id: 'Tiba 2-3 Jam Tanpa Biaya Kilat',
      hero_subtitle: 'Order in under 2 minutes without registration. Clear zone shipping upfront, QRIS/Bank transfer, and real installation proof photo.',
      hero_subtitle_id: 'Pesan mendadak duka cita, grand opening, atau wedding tanpa daftar akun. Ongkir zona jelas di awal, bebas biaya lembur, dan foto terpasang di lokasi.',
      about_image: '/assets/bungapapan1/papan-duka.jpg',
      popularity_score: 106,
      short_description: 'Template bunga papan gaya Express Marketplace 24 Jam (Charcoal & Signal Orange) dengan live search di header, filter cepat, mini-cart melayang, checkout tanpa login, dan harga all-in tanpa biaya kilat.',
      full_description: 'PapanExpress 24H (bungapapan3) dirancang untuk kecepatan pemesanan mendadak (duka cita, grand opening pagi, wedding last-minute). Memuat pencarian live di header, strip chip acara cepat, kartu produk padat harga satu baris, mini-cart melayang, guest checkout tanpa login, live preview teks papan, serta admin terpadu.',
      tech_stack: ['React', 'Tailwind CSS', 'Express Marketplace UI', 'Guest Checkout', 'QRIS & MySQL Admin'],
      social_handle: 'papanexpress.id',
      trust: [
        { key: 'fast', enabled: true, icon: 'Clock', title_id: 'Siap Kirim 2-3 Jam', sub_id: 'Tanpa biaya kilat tambahan', title_en: '2-3 Hr Ready', sub_en: 'Zero rush surcharge' },
        { key: 'guest', enabled: true, icon: 'Sparkles', title_id: 'Tanpa Login / Daftar', sub_id: 'Langsung checkout 1 halaman', title_en: 'No Login Needed', sub_en: '1-page guest checkout' },
        { key: 'net', enabled: true, icon: 'ShieldCheck', title_id: 'Harga Pasti All-In', sub_id: 'Gratis ambil rangka kembali', title_en: 'All-In Net Price', sub_en: 'Free frame pickup' },
        { key: 'proof', enabled: true, icon: 'Camera', title_id: '2 Foto Bukti Asli', sub_id: 'Workshop & lokasi acara', title_en: 'Dual Proof Photos', sub_en: 'Workshop & venue proof' },
      ],
      testimonials: [
        { customer_name: 'Fajar Hidayat', occasion: 'Papan Duka Cita Siaga Malam', occasion_en: 'Night Condolence Board', quote: 'Pesan jam 8 malam tanpa ribet bikin akun, jam 10.30 sudah terpasang rapi di rumah duka lengkap dengan fotonya. Nol biaya lembur!', quote_en: 'Ordered at 8 PM without signup, installed by 10:30 PM with photo proof. Zero night surcharge!' },
        { customer_name: 'Lia Kusuma', occasion: 'Grand Opening Kafe', occasion_en: 'Cafe Grand Opening', quote: 'Paling cepat prosesnya dibanding pesan lewat chat bolak-balik. Harga sudah jelas di awal, langsung bayar QRIS.', quote_en: 'So much faster than endless chat threads. Clear pricing upfront, instant QRIS payment.' },
        { customer_name: 'Antonius B.', occasion: 'Papan Ucapan Selamat', occasion_en: 'Congratulatory Board', quote: 'Live preview teksnya bikin tenang tidak salah ketik nama PT dan gelar. Mantap dan transparan.', quote_en: 'Live text preview prevented typos in company names. Transparent and reliable.' },
      ],
      about_body_id: 'PapanExpress 24H hadir untuk kebutuhan kirim bunga papan yang cepat, tepat waktu, dan transparan. Tanpa daftar akun, tanpa biaya kilat tersembunyi, dan selalu disertai bukti foto ganda.',
      about_body_en: 'PapanExpress 24H delivers urgent floral boards swiftly and transparently with guest checkout, zero rush surcharges, and dual photo proof.',
    },
    {
      site_slug: 'bungapapan4',
      store_name: 'KaryaPapan Artisan',
      store_tagline: 'ATELIER PAPAN RUSTIK & AKRILIK',
      store_address: 'Jl. Kemang Timur No. 42, Jakarta Selatan',
      store_phone: '6281277889900',
      whatsapp_number: '6281277889900',
      store_email: 'studio@karyapapan.id',
      store_hours: 'Senin - Minggu: 07:00 - 21:00 WIB',
      announcement_text: 'Koleksi Papan Akrilik, Rustik & Bunga Segar | Pesan Tanpa Login | Harga Transparan',
      announcement_text_en: 'Acrylic, Rustic & Fresh Floral Boards | No Login | Transparent Pricing',
      theme_primary: '#232320',
      theme_accent: '#EAE4DA',
      theme_accent_deep: '#9C5B3C',
      theme_bg: '#FAF8F3',
      theme_hero_accent: '#9C5B3C',
      hero_image: '/assets/bungapapan1/papan-akrilik.jpg',
      hero_badge: 'ARTISAN FLORAL BOARD STUDIO',
      hero_badge_id: 'STUDIO PAPAN BUNGA MODERN & AKRILIK',
      hero_title: 'Refined Boards',
      hero_title_id: 'Rangkaian Papan Bersahaja',
      hero_title_accent: 'Crafted with Balance',
      hero_title_accent_id: 'Elegan, Jelas & Tanpa Biaya Lain',
      hero_subtitle: 'Editorial floral boards, frosted acrylic easels, and standing flowers with guest ordering, upfront net pricing, and dual proof photography.',
      hero_subtitle_id: 'Perpaduan estetika rustik, papan akrilik modern, dan standing flower dengan pemesanan tanpa login, harga all-in jujur, dan dokumentasi foto lengkap.',
      about_image: '/assets/bungapapan1/standing-flower.jpg',
      popularity_score: 105,
      short_description: 'Template bunga papan gaya Artisan Minimalist / Wabi-Sabi (Rice Paper, Sumi Charcoal & Terracotta) menonjolkan papan akrilik, rustik, dan standing flower dengan checkout tanpa login.',
      full_description: 'KaryaPapan Artisan (bungapapan4) menghadirkan nuansa studio bunga tenang, editorial, dan modern dengan header masthead simetris, galeri bernomor, serta fokus pada estetika papan akrilik, rustik, dan standing flower. Lengkap dengan guest checkout, live preview teks papan, zona ongkir pasti, dan admin terpadu.',
      tech_stack: ['React', 'Tailwind CSS', 'Artisan Editorial UI', 'Guest Checkout', 'QRIS & MySQL Admin'],
      social_handle: 'karyapapan.id',
      trust: [
        { key: 'artisan', enabled: true, icon: 'Flower2', title_id: 'Kurasi Estetika Modern', sub_id: 'Papan akrilik, rustik & segar', title_en: 'Modern Curation', sub_en: 'Acrylic, rustic & fresh' },
        { key: 'guest', enabled: true, icon: 'Sparkles', title_id: 'Pesan Tanpa Akun', sub_id: 'Cukup isi teks & lokasi', title_en: 'No Account Needed', sub_en: 'Text & venue only' },
        { key: 'price', enabled: true, icon: 'ShieldCheck', title_id: 'Harga All-In Jujur', sub_id: 'Rp 0 biaya ambil easel/rangka', title_en: 'Honest All-In Price', sub_en: 'Free easel/frame pickup' },
        { key: 'proof', enabled: true, icon: 'Camera', title_id: 'Bukti Foto Kurasi', sub_id: 'Foto studio & foto venue', title_en: 'Curated Proof', sub_en: 'Studio & venue photos' },
      ],
      testimonials: [
        { customer_name: 'Nadia Pramesti', occasion: 'Papan Akrilik Rustik Pernikahan', occasion_en: 'Wedding Acrylic Board', quote: 'Papan akriliknya sangat estetik untuk venue indoor hotel. Tidak perlu daftar akun dan harga sudah termasuk easel tanpa tambahan apa pun.', quote_en: 'The acrylic board looked stunning indoors. No signup needed and the easel was included at zero extra fee.' },
        { customer_name: 'Kevin Tanoto', occasion: 'Standing Flower Galeri', occasion_en: 'Gallery Standing Flower', quote: 'Detail bunga dan komposisi warnanya rapi seperti foto. Senang sekali mendapat foto hasil jadi sebelum dikirim.', quote_en: 'Crisp floral styling true to photo. Loved seeing the workshop shot before dispatch.' },
        { customer_name: 'Maya Santika', occasion: 'Grand Opening Studio', occasion_en: 'Studio Grand Opening', quote: 'Pemesanan super tenang dan jelas. Semua rincian ongkir zona tertulis di awal sebelum bayar.', quote_en: 'Calm, transparent ordering. Zone delivery rates were clear upfront before payment.' },
      ],
      about_body_id: 'KaryaPapan Artisan merangkai papan ucapan bernilai estetika tinggi untuk ruang modern, pernikahan intim, peluncuran brand, dan galeri. Transparan sejak harga pertama hingga rangka diambil kembali.',
      about_body_en: 'KaryaPapan Artisan creates balanced, modern floral boards for intimate weddings, launches, and galleries with transparent all-in pricing.',
    },
    {
      site_slug: 'bungapapan5',
      store_name: 'RoyalFlora Gala',
      store_tagline: 'VIP & GALA FLORAL BOARDS',
      store_address: 'Jl. Dharmawangsa Raya No. 12, Jakarta Selatan',
      store_phone: '6281188990011',
      whatsapp_number: '6281188990011',
      store_email: 'concierge@royalfloragala.id',
      store_hours: 'Concierge 24 Jam (Prioritas Hotel & Ballroom)',
      announcement_text: 'Papan Gandeng VIP 4 Meter & Gala Series | Pesan Tanpa Login | Harga Nett & Bukti Foto',
      announcement_text_en: '4m VIP Tandem & Gala Boards | Guest Checkout | Nett Pricing & Dual Proof',
      theme_primary: '#D4AF6A',
      theme_accent: '#331823',
      theme_accent_deep: '#D4AF6A',
      theme_bg: '#191115',
      theme_hero_accent: '#D4AF6A',
      hero_image: '/assets/bungapapan1/papan-double-vip.jpg',
      hero_badge: 'DARK LUXURY GALA & VIP COLLECTION',
      hero_badge_id: 'KOLEKSI GALA & PAPAN GANDENG VIP',
      hero_title: 'Prestigious Boards',
      hero_title_id: 'Papan Bunga Kelas VIP',
      hero_title_accent: 'For Grand Occasions',
      hero_title_accent_id: 'Berwibawa, Eksklusif & Transparan',
      hero_subtitle: 'Statement double-tandem and ballroom floral boards ordered effortlessly without login. Transparent nett rates, zero pickup fees, dual proof photos.',
      hero_subtitle_id: 'Koleksi papan gandeng 4 meter dan rangkaian ballroom mewah dengan proses pemesanan mudah tanpa login, harga nett final, dan foto bukti terpasang di venue.',
      about_image: '/assets/bungapapan1/papan-wedding.jpg',
      popularity_score: 104,
      short_description: 'Template bunga papan mewah gaya Dark Luxury Gala (Obsidian Burgundy & Champagne Gold) untuk papan gandeng VIP, ballroom hotel, dan direksi dengan checkout tanpa login.',
      full_description: 'RoyalFlora Gala (bungapapan5) memadukan latar obsidian-burgundy mewah dengan aksen emas antik, menonjolkan papan gandeng VIP 4 meter dan rangkaian grand wedding/corporate gala. Dilengkapi guest checkout tanpa login, live preview teks papan, zona ongkir pasti, QRIS & Transfer Bank, serta admin terpadu.',
      tech_stack: ['React', 'Tailwind CSS', 'Dark Luxury Gala UI', 'Guest Checkout', 'QRIS & MySQL Admin'],
      social_handle: 'royalfloragala.id',
      trust: [
        { key: 'vip', enabled: true, icon: 'Award', title_id: 'Kualitas Kelas VIP', sub_id: 'Papan gandeng 4m & logo gratis', title_en: 'VIP Prestige Grade', sub_en: '4m tandem & free logo' },
        { key: 'guest', enabled: true, icon: 'Sparkles', title_id: 'Concierge Tanpa Login', sub_id: 'Cepat untuk sekretaris & direksi', title_en: 'No-Login Concierge', sub_en: 'Fast for executives' },
        { key: 'net', enabled: true, icon: 'ShieldCheck', title_id: 'Harga Nett Final', sub_id: 'Tanpa biaya tersembunyi', title_en: 'Final Nett Rate', sub_en: 'Zero hidden charges' },
        { key: 'proof', enabled: true, icon: 'Camera', title_id: '2 Foto Dokumentasi', sub_id: 'Workshop & lobi hotel/venue', title_en: 'Dual Proof Report', sub_en: 'Workshop & lobby setup' },
      ],
      testimonials: [
        { customer_name: 'H. Gunawan - Komisaris Utama', occasion: 'Papan Gandeng VIP 4 Meter', occasion_en: '4m VIP Tandem Board', quote: 'Hasilnya paling menonjol dan berwibawa di depan ballroom hotel. Staf saya cukup pesan tanpa login, invoice nett sangat jelas.', quote_en: 'The most distinguished board outside the ballroom. My assistant ordered without login with a crystal-clear nett invoice.' },
        { customer_name: 'dr. Caroline Halim', occasion: 'Happy Wedding Royal Maroon', occasion_en: 'Royal Maroon Wedding Board', quote: 'Rangkaian bunganya sangat padat dan elegan. Foto bukti sebelum berangkat dan saat terpasang sangat menenangkan.', quote_en: 'Dense, elegant blooms. Seeing both pre-dispatch and on-site photos gave total peace of mind.' },
        { customer_name: 'Rendra Kusuma - Corporate Affairs', occasion: 'HUT Perusahaan & Peresmian', occasion_en: 'Corporate Anniversary', quote: 'Gratis pemasangan logo perusahaan dan pengambilan rangka kembali. Tidak ada biaya tak terduga sama sekali.', quote_en: 'Free company logo placement and frame pickup. Zero unexpected fees afterward.' },
      ],
      about_body_id: 'RoyalFlora Gala spesialis papan bunga prestisius ukuran besar dan ganda untuk ballroom hotel, perbankan, instansi pemerintah, dan momen keluarga istimewa. Semua harga nett all-in tanpa biaya tambahan setelah pengantaran.',
      about_body_en: 'RoyalFlora Gala crafts prestigious large and tandem floral boards for hotel ballrooms, banks, and distinguished milestones with transparent all-in pricing.',
    },
  ];

  for (const bp of extraBungaPapanDefs) {
    if (!(await FloristSetting.findOne({ where: { site_slug: bp.site_slug } }))) {
      await FloristSetting.create({
        site_slug: bp.site_slug,
        store_name: bp.store_name,
        store_tagline: bp.store_tagline,
        store_logo: null,
        store_address: bp.store_address,
        store_phone: bp.store_phone,
        whatsapp_number: bp.whatsapp_number,
        store_email: bp.store_email,
        store_hours: bp.store_hours,
        currency_symbol: 'Rp',
        announcement_text: bp.announcement_text,
        announcement_text_en: bp.announcement_text_en,
        show_announcement: true,
        theme_primary: bp.theme_primary,
        theme_accent: bp.theme_accent,
        theme_accent_deep: bp.theme_accent_deep,
        theme_bg: bp.theme_bg,
        theme_hero_accent: bp.theme_hero_accent,
        trust_items_json: JSON.stringify(bp.trust),
        hero_image: bp.hero_image,
        hero_badge: bp.hero_badge,
        hero_badge_id: bp.hero_badge_id,
        show_hero_badge: true,
        hero_title: bp.hero_title,
        hero_title_id: bp.hero_title_id,
        hero_title_accent: bp.hero_title_accent,
        hero_title_accent_id: bp.hero_title_accent_id,
        show_hero_title: true,
        hero_subtitle: bp.hero_subtitle,
        hero_subtitle_id: bp.hero_subtitle_id,
        show_hero_subtitle: true,
        about_image: bp.about_image,
        about_kicker: 'About Us',
        about_kicker_id: 'Tentang Kami',
        about_title: bp.store_name,
        about_title_id: bp.store_name,
        about_body: bp.about_body_en,
        about_body_id: bp.about_body_id,
        qris_image: '/assets/ecomflorist1/sample-qris.png',
        qris_account_name: bp.store_name,
        payment_instructions: '1. Bayar PERSIS sesuai Total Final (Rp 0 biaya admin tambahan).\n2. Pilih QRIS atau Transfer Bank resmi.\n3. Simpan bukti bayar lalu unggah di halaman Lacak Pesanan.\n4. Kami verifikasi manual dan langsung memulai produksi.',
        delivery_fee: 0,
        free_delivery_min: 0,
        min_lead_days: 0,
        max_advance_days: 90,
        instagram_url: `https://instagram.com/${bp.social_handle}`,
        facebook_url: `https://facebook.com/${bp.social_handle}`,
        tiktok_url: '',
        show_social_media: true,
        social_links_json: JSON.stringify({
          instagram: { enabled: true, url: `https://instagram.com/${bp.social_handle}` },
          facebook: { enabled: true, url: `https://facebook.com/${bp.social_handle}` },
          tiktok: { enabled: false, url: '' },
          youtube: { enabled: false, url: '' },
          threads: { enabled: false, url: '' },
          pinterest: { enabled: false, url: '' },
          discord: { enabled: false, url: '' },
          x: { enabled: false, url: '' },
          linkedin: { enabled: false, url: '' },
        }),
        bank_accounts_json: JSON.stringify(bpBankAccounts),
        delivery_zones_json: JSON.stringify(bpDeliveryZones),
        transparency_note_id: 'Harga yang tampil saat checkout adalah Harga Final (All-In / Nett). Sudah termasuk papan, penulisan teks kustom, logo perusahaan bila ada, ongkir sesuai zona pilihan, dan pengambilan rangka gratis (Rp 0). Tidak ada biaya tambahan setelah pengantaran.',
        transparency_note_en: 'Checkout total is your Final All-In Nett Price: includes board, custom lettering, optional logo, zone delivery, and free frame pickup (Rp 0). Zero post-delivery charges.',
        pickup_fee_note_id: 'Rp 0 (Gratis diambil kembali setelah acara)',
        pickup_fee_note_en: 'Rp 0 (Free collection after event)',
        seo_description: bp.short_description,
      });
    }

    if ((await FloristTestimonial.count({ where: { site_slug: bp.site_slug } })) === 0) {
      await FloristTestimonial.bulkCreate(
        bp.testimonials.map((t) => ({
          site_slug: bp.site_slug,
          customer_name: t.customer_name,
          occasion: t.occasion,
          occasion_en: t.occasion_en,
          quote: t.quote,
          quote_en: t.quote_en,
          rating: 5,
          is_active: true,
        }))
      );
    }

    if ((await FloristCustomMenu.count({ where: { site_slug: bp.site_slug } })) === 0) {
      await FloristCustomMenu.create({
        site_slug: bp.site_slug,
        slug: 'tentang',
        menu_label_id: 'Tentang',
        menu_label_en: 'About',
        kicker_id: bp.store_name,
        kicker_en: bp.store_name,
        title_id: bp.store_name,
        title_en: bp.store_name,
        body_id: bp.about_body_id,
        body_en: bp.about_body_en,
        image_url: bp.about_image,
        show_cta: true,
        cta_label_id: 'Lihat Katalog',
        cta_label_en: 'Browse Catalog',
        cta_target: 'shop',
        sort_order: 1,
        is_system: true,
        is_active: true,
      });
    }

    if (ecomCatExtra && !(await Template.findOne({ where: { slug: bp.site_slug } }))) {
      const tpl = await Template.create({
        category_id: ecomCatExtra.id,
        name: bp.site_slug,
        slug: bp.site_slug,
        short_description: bp.short_description,
        full_description: bp.full_description,
        starting_price: 599000,
        demo_route: `/demo/${bp.site_slug}`,
        cover_image: bp.hero_image,
        tech_stack: bp.tech_stack,
        pages_included: [
          'Beranda & Filter Acara',
          'Katalog Spesifikasi & Harga All-In',
          'Checkout Cepat Tanpa Login + Live Preview Papan',
          'Tabel Zona Ongkir & Transparansi Rp 0',
          'Lacak Pesanan Tanpa Login + 2 Foto Bukti',
          'Dashboard Admin Pemilik Terpadu',
        ],
        responsive_support: true,
        popularity_score: bp.popularity_score,
        is_featured: true,
        is_published: true,
      });
      const feats = [
        'Checkout super mudah tanpa login/daftar akun + lacak pesanan cukup No. Order & No. WA',
        'Live preview teks papan & opsional upload logo perusahaan gratis',
        'Harga nett all-in transparan (zona ongkir pasti di awal, gratis ambil rangka Rp 0)',
        'Terhubung ke admin terpadu EcomFlorist1AdminPage + Bulk Import Excel/ZIP & Export CSV',
        'Pengaturan toko, zona ongkir, rekening bank, testimoni & menu custom terisolasi per template',
      ];
      for (let i = 0; i < feats.length; i++) {
        await TemplateFeature.create({ template_id: tpl.id, feature_text: feats[i], sort_order: i });
      }
    }
  }

  console.log('[Florist] Schema, bilingual fields, social media & bungapapan1..5 verified automatically.');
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
