'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // 1. Settings
    const existingSettings = await queryInterface.sequelize.query(
      'SELECT id FROM florist_settings LIMIT 1',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (existingSettings.length === 0) {
      await queryInterface.bulkInsert('florist_settings', [
        {
          store_name: 'Bloom & Co.',
          store_tagline: 'FLOWERS & GIFTS',
          store_logo: null,
          store_address: 'Jl. Senopati No. 48, Kebayoran Baru, Jakarta Selatan 12190',
          store_phone: '6281234567890',
          whatsapp_number: '6281234567890',
          store_email: 'hello@bloomandco.id',
          store_hours: 'Mon - Sun: 08:00 - 20:00 WIB',
          currency_symbol: 'Rp',
          announcement_text: 'Free Delivery on orders over Rp 500.000',
          hero_badge: 'FRESH FLOWERS, MADE WITH LOVE',
          hero_title: 'Make Every Moment',
          hero_title_accent: 'Bloom Beautifully',
          hero_subtitle:
            'Send love, happiness, and unforgettable memories through beautiful flower arrangements.',
          qris_image: '/assets/ecomflorist1/sample-qris.png',
          qris_account_name: 'Bloom & Co. Florist Studio',
          payment_instructions:
            '1. Open any banking app or e-wallet (GoPay, OVO, DANA, ShopeePay, BCA, Mandiri, BRI).\n2. Scan the QRIS code above and enter the EXACT total amount shown.\n3. Complete the payment and take a screenshot of the receipt.\n4. Upload your payment proof below so our owner can verify it manually.',
          delivery_fee: 25000,
          free_delivery_min: 500000,
          min_lead_days: 0,
          max_advance_days: 60,
          instagram_url: 'https://instagram.com/bloomandco.id',
          tiktok_url: 'https://tiktok.com/@bloomandco.id',
          facebook_url: 'https://facebook.com/bloomandco.id',
          ga_measurement_id: '',
          gsc_verification: '',
          seo_description:
            'Fresh handcrafted flower bouquets, luxury hatboxes, roses, orchids, and curated floral gifts with scheduled delivery and QRIS payment.',
          created_at: now,
          updated_at: now,
        },
      ]);
    }

    // 2. Categories & Occasions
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
      const exists = await queryInterface.sequelize.query(
        'SELECT id FROM florist_categories WHERE slug = :slug LIMIT 1',
        { replacements: { slug: c.slug }, type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (exists.length === 0) {
        await queryInterface.bulkInsert('florist_categories', [{ ...c, is_active: true, created_at: now, updated_at: now }]);
      }
    }

    const catRows = await queryInterface.sequelize.query('SELECT id, slug FROM florist_categories', {
      type: queryInterface.sequelize.QueryTypes.SELECT,
    });
    const catId = Object.fromEntries(catRows.map((r) => [r.slug, r.id]));

    // 3. Products
    const products = [
      {
        name: 'Blush Pink Rose Hatbox',
        slug: 'blush-pink-rose-hatbox',
        category_id: catId['gift-boxes'],
        occasion_id: catId['birthday'],
        description: 'A romantic dome of 24 hand-selected blush pink and pale peach garden roses nested inside our signature matte velvet hatbox. Includes a complimentary handwritten ribbon card.',
        price: 485000,
        stock: 18,
        images_json: JSON.stringify(['/assets/ecomflorist1/prod-blush-roses.jpg', '/assets/ecomflorist1/prod-gift-box.jpg']),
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
        images_json: JSON.stringify(['/assets/ecomflorist1/prod-red-roses.jpg']),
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
        images_json: JSON.stringify(['/assets/ecomflorist1/prod-white-lilies.jpg', '/assets/ecomflorist1/occ-sympathy.jpg']),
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
        images_json: JSON.stringify(['/assets/ecomflorist1/occ-congrats.jpg']),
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
        images_json: JSON.stringify(['/assets/ecomflorist1/prod-orchid-elegance.jpg']),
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
        images_json: JSON.stringify(['/assets/ecomflorist1/prod-gift-box.jpg', '/assets/ecomflorist1/prod-blush-roses.jpg']),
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
        images_json: JSON.stringify(['/assets/ecomflorist1/prod-pastel-tulips.jpg']),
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
        images_json: JSON.stringify(['/assets/ecomflorist1/occ-new-baby.jpg']),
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
        images_json: JSON.stringify(['/assets/ecomflorist1/occ-sympathy.jpg']),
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
        images_json: JSON.stringify(['/assets/ecomflorist1/prod-green-plant.jpg']),
        is_featured: false,
        is_bestseller: false,
        rating: 4.7,
        review_count: 31,
      },
    ];
    for (const p of products) {
      const exists = await queryInterface.sequelize.query(
        'SELECT id FROM florist_products WHERE slug = :slug LIMIT 1',
        { replacements: { slug: p.slug }, type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (exists.length === 0) {
        await queryInterface.bulkInsert('florist_products', [
          { ...p, is_available: true, is_active: true, created_at: now, updated_at: now },
        ]);
      }
    }

    // 4. Delivery time slots
    const existingSlots = await queryInterface.sequelize.query(
      'SELECT id FROM florist_delivery_slots LIMIT 1',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (existingSlots.length === 0) {
      await queryInterface.bulkInsert('florist_delivery_slots', [
        { slot_label: 'Morning (09:00 - 12:00)', start_time: '09:00', end_time: '12:00', max_capacity: 6, is_active: true, created_at: now, updated_at: now },
        { slot_label: 'Afternoon (13:00 - 16:00)', start_time: '13:00', end_time: '16:00', max_capacity: 6, is_active: true, created_at: now, updated_at: now },
        { slot_label: 'Evening (16:00 - 19:00)', start_time: '16:00', end_time: '19:00', max_capacity: 4, is_active: true, created_at: now, updated_at: now },
      ]);
    }

    // 5. Sample holiday blocked date (+14 days)
    const holiday = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const existingHol = await queryInterface.sequelize.query(
      'SELECT id FROM florist_blocked_dates WHERE blocked_date = :d LIMIT 1',
      { replacements: { d: holiday }, type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (existingHol.length === 0) {
      await queryInterface.bulkInsert('florist_blocked_dates', [
        { blocked_date: holiday, reason: 'Monthly Studio Maintenance Day', created_at: now },
      ]);
    }

    // 6. Testimonials
    const existingTest = await queryInterface.sequelize.query(
      'SELECT id FROM florist_testimonials LIMIT 1',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (existingTest.length === 0) {
      await queryInterface.bulkInsert('florist_testimonials', [
        { customer_name: 'Clarissa Tan', occasion: 'Birthday Bouquet', quote: 'The Blush Pink Rose Hatbox arrived fresh and right on schedule. Seeing the delivery proof photo on my order page made the surprise so reassuring!', rating: 5, is_active: true, created_at: now },
        { customer_name: 'Dimas Pratama', occasion: 'Anniversary Roses', quote: 'Ordered two weeks in advance and paid easily via QRIS. My wife said they were the most fragrant roses she has ever received.', rating: 5, is_active: true, created_at: now },
        { customer_name: 'Nadia Kusuma', occasion: 'New Baby Gift', quote: 'Bloom & Co. handled the gift card and ribbon with so much care. Effortless WhatsApp communication and genuinely premium quality.', rating: 5, is_active: true, created_at: now },
      ]);
    }

    // 7. Register template `ecomflorist1` in jalintech catalog
    const existingTpl = await queryInterface.sequelize.query(
      "SELECT id FROM templates WHERE slug = 'ecomflorist1' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (existingTpl.length === 0) {
      const [ecomCat] = await queryInterface.sequelize.query(
        "SELECT id FROM categories WHERE slug = 'ecommerce' LIMIT 1",
        { type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (ecomCat) {
        await queryInterface.bulkInsert('templates', [
          {
            category_id: ecomCat.id,
            name: 'ecomflorist1',
            slug: 'ecomflorist1',
            short_description:
              'Website toko bunga online single-store lengkap dengan katalog buket, penjadwalan tanggal & slot kirim, pembayaran QRIS + upload bukti bayar, tracking order, foto bukti kirim, integrasi WhatsApp, dan dashboard admin pemilik.',
            full_description:
              'Dirancang khusus untuk bisnis florist independen (single-store, bukan marketplace). Pelanggan dapat menjelajahi buket & hampers bunga, registrasi/login cepat dengan nomor HP, memilih tanggal & slot pengiriman beberapa minggu ke depan, membayar lewat QRIS dan mengunggah bukti pembayaran, memantau status order 6 tahap, melihat foto bukti pengiriman dari pemilik, serta menghubungi studio via WhatsApp. Dilengkapi panel admin pemilik lengkap (produk, kategori, verifikasi pembayaran manual, kalender booking, bukti kirim, pelanggan, laporan CSV, dan pengaturan toko).',
            starting_price: 599000,
            demo_route: '/demo/ecomflorist1',
            cover_image: '/assets/ecomflorist1/hero-banner.jpg',
            tech_stack: JSON.stringify([
              'React',
              'Tailwind CSS',
              'Express.js REST API',
              'QRIS Payment Proof',
              'MySQL Admin Dashboard',
            ]),
            pages_included: JSON.stringify([
              'Homepage & Best Sellers',
              'Katalog Filter & Detail Produk',
              'Keranjang & Booking Jadwal Kirim',
              'Pembayaran QRIS & Upload Bukti',
              'Tracking Order & Bukti Pengiriman',
              'Dashboard Admin Owner Lengkap',
            ]),
            responsive_support: true,
            popularity_score: 105,
            is_featured: true,
            is_published: true,
            created_at: now,
            updated_at: now,
          },
        ]);

        const [createdTpl] = await queryInterface.sequelize.query(
          "SELECT id FROM templates WHERE slug = 'ecomflorist1' LIMIT 1",
          { type: queryInterface.sequelize.QueryTypes.SELECT }
        );
        if (createdTpl) {
          await queryInterface.bulkInsert('template_features', [
            { template_id: createdTpl.id, feature_text: 'Katalog bunga elegan, filter kategori/occasion & keranjang belanja dinamis', sort_order: 0, created_at: now, updated_at: now },
            { template_id: createdTpl.id, feature_text: 'Booking jadwal kirim masa depan dengan batas kapasitas slot & tanggal libur toko', sort_order: 1, created_at: now, updated_at: now },
            { template_id: createdTpl.id, feature_text: 'Pembayaran QRIS manual dengan upload & verifikasi bukti bayar oleh pemilik', sort_order: 2, created_at: now, updated_at: now },
            { template_id: createdTpl.id, feature_text: 'Tracking 6 status, upload foto bukti kirim & integrasi WhatsApp pre-filled', sort_order: 3, created_at: now, updated_at: now },
            { template_id: createdTpl.id, feature_text: 'Panel admin owner lengkap dengan kalender booking, laporan penjualan & export CSV', sort_order: 4, created_at: now, updated_at: now },
          ]);
        }
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('templates', { slug: 'ecomflorist1' });
    await queryInterface.bulkDelete('florist_testimonials', null);
    await queryInterface.bulkDelete('florist_blocked_dates', null);
    await queryInterface.bulkDelete('florist_delivery_slots', null);
    await queryInterface.bulkDelete('florist_products', null);
    await queryInterface.bulkDelete('florist_categories', null);
    await queryInterface.bulkDelete('florist_settings', null);
  },
};
