'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. serviceac_services
    await queryInterface.createTable('serviceac_services', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(160), allowNull: false },
      slug: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      category: { type: Sequelize.STRING(60), allowNull: false, defaultValue: 'Perawatan' },
      short_description: { type: Sequelize.TEXT, allowNull: true },
      base_price: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 75000 },
      unit_label: { type: Sequelize.STRING(40), allowNull: false, defaultValue: '/unit' },
      duration_minutes: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 45 },
      warranty_days: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 30 },
      image_url: { type: Sequelize.STRING(300), allowNull: true },
      is_popular: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 2. serviceac_portfolios
    await queryInterface.createTable('serviceac_portfolios', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(180), allowNull: false },
      client_type: { type: Sequelize.STRING(80), allowNull: false, defaultValue: 'Rumah Tinggal' },
      location: { type: Sequelize.STRING(140), allowNull: false },
      service_done: { type: Sequelize.STRING(160), allowNull: false },
      summary: { type: Sequelize.TEXT, allowNull: true },
      image_url: { type: Sequelize.STRING(300), allowNull: true },
      completed_date: { type: Sequelize.STRING(40), allowNull: true },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 3. serviceac_testimonials
    await queryInterface.createTable('serviceac_testimonials', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      customer_name: { type: Sequelize.STRING(140), allowNull: false },
      customer_role: { type: Sequelize.STRING(140), allowNull: true },
      service_name: { type: Sequelize.STRING(140), allowNull: true },
      rating: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 5 },
      quote: { type: Sequelize.TEXT, allowNull: false },
      source: { type: Sequelize.STRING(60), allowNull: false, defaultValue: 'Google Review' },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 4. serviceac_customers
    await queryInterface.createTable('serviceac_customers', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(140), allowNull: false },
      phone: { type: Sequelize.STRING(40), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: true },
      address: { type: Sequelize.STRING(350), allowNull: true },
      area: { type: Sequelize.STRING(120), allowNull: true },
      customer_type: { type: Sequelize.STRING(40), allowNull: false, defaultValue: 'Personal' },
      ac_units_count: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      total_orders: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      last_service_at: { type: Sequelize.DATE, allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('serviceac_customers', ['phone']);

    // 5. serviceac_requests
    await queryInterface.createTable('serviceac_requests', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      request_code: { type: Sequelize.STRING(40), allowNull: false, unique: true },
      request_type: {
        type: Sequelize.ENUM('booking', 'quotation'),
        allowNull: false,
        defaultValue: 'booking',
      },
      customer_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'serviceac_customers', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      service_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'serviceac_services', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      customer_name: { type: Sequelize.STRING(140), allowNull: false },
      phone: { type: Sequelize.STRING(40), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: true },
      address: { type: Sequelize.STRING(350), allowNull: false },
      area: { type: Sequelize.STRING(120), allowNull: true },
      service_name: { type: Sequelize.STRING(160), allowNull: false },
      ac_type: { type: Sequelize.STRING(80), allowNull: false, defaultValue: 'Split Wall' },
      pk_size: { type: Sequelize.STRING(40), allowNull: false, defaultValue: '1 PK' },
      unit_count: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      estimated_total: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      preferred_date: { type: Sequelize.STRING(40), allowNull: true },
      preferred_slot: { type: Sequelize.STRING(60), allowNull: true },
      assigned_technician: { type: Sequelize.STRING(120), allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      status: {
        type: Sequelize.ENUM('Baru', 'Dijadwalkan', 'Dikerjakan', 'Selesai', 'Dibatalkan'),
        allowNull: false,
        defaultValue: 'Baru',
      },
      conversion_source: { type: Sequelize.STRING(80), allowNull: false, defaultValue: 'web_form' },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('serviceac_requests', ['request_type']);
    await queryInterface.addIndex('serviceac_requests', ['status']);

    // 6. serviceac_conversion_events
    await queryInterface.createTable('serviceac_conversion_events', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      event_name: { type: Sequelize.STRING(60), allowNull: false },
      source_section: { type: Sequelize.STRING(80), allowNull: true },
      meta_label: { type: Sequelize.STRING(200), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('serviceac_conversion_events', ['event_name']);

    // Seed client_website for serviceac if missing
    const [existingSite] = await queryInterface.sequelize.query(
      "SELECT id FROM client_websites WHERE subdomain = 'serviceac' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const [profCat] = await queryInterface.sequelize.query(
      "SELECT id FROM categories WHERE slug = 'professional-services' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const categoryId = profCat ? profCat.id : 1;

    if (!existingSite) {
      await queryInterface.bulkInsert('client_websites', [
        {
          category_id: categoryId,
          company_name: 'serviceac',
          subdomain: 'serviceac',
          logo_url: null,
          address: 'Jl. Kesehatan Raya No. 45, Bintaro, Jakarta Selatan 12330',
          email: 'halo@serviceac.jalintech.com',
          phone: '081234567890',
          tagline: 'Jasa Cuci, Isi Freon & Perbaikan AC Bergaransi — Teknisi Datang Tepat Waktu',
          description:
            'Layanan service AC profesional untuk rumah, apartemen, ruko, dan perkantoran di area Jakarta & sekitarnya. Didukung teknisi bersertifikat, garansi pengerjaan 30 hari, kalkulator estimasi harga transparan, serta booking jadwal online.',
          custom_config: JSON.stringify({
            header_jargon: 'Layanan Service AC Profesional & Bergaransi',
            local_city: 'Jakarta Selatan & Jabodetabek',
            service_areas: 'Jakarta Selatan, Jakarta Barat, Jakarta Pusat, Tangerang Selatan, Depok, Bekasi',
            business_hours: 'Senin – Minggu: 07.30 – 21.00 WIB (Siaga Darurat 24 Jam)',
            google_maps_embed_url: '',
            google_maps_link: 'https://maps.google.com/?q=Bintaro+Jakarta+Selatan',
            gbp_place_name: 'serviceac — Pusat Service AC Jakarta',
            gbp_profile_url: 'https://www.google.com/maps/search/?api=1&query=service+ac+jakarta+selatan',
            gbp_rating: '4.9',
            gbp_review_count: '340',
            gbp_verified: true,
            ga_measurement_id: '',
            tracking_enabled: true,
            seo_title: 'serviceac — Jasa Service AC Jakarta & Sekitarnya Bergaransi 30 Hari',
            seo_description:
              'Jasa cuci AC, isi freon R32/R410A, bongkar pasang, dan perbaikan AC tidak dingin di Jakarta Selatan & Jabodetabek. Hitung estimasi biaya & booking teknisi sekarang.',
            seo_keywords:
              'service ac jakarta, cuci ac terdekat, isi freon r32, pasang ac split, perbaikan ac tidak dingin, booking teknisi ac',
            hero_image_url: '/assets/serviceac/hero-service.webp',
          }),
          is_published: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }

    // Seed template entry for serviceac if missing
    const [existingTpl] = await queryInterface.sequelize.query(
      "SELECT id FROM templates WHERE slug = 'serviceac' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (!existingTpl) {
      await queryInterface.bulkInsert('templates', [
        {
          category_id: categoryId,
          name: 'serviceac',
          slug: 'serviceac',
          short_description:
            'Template website Service AC lengkap dengan kalkulator estimasi harga, booking teknisi, formulir penawaran, Google Maps & GBP, SEO lokal, GA4 tracking, manajemen pelanggan, dan laporan layanan.',
          full_description:
            'Solusi website lengkap dan cepat untuk usaha Service AC rumahan hingga kontraktor HVAC komersial. Dilengkapi landing page responsif, daftar layanan dinamis, kalkulator estimasi biaya interaktif, form booking teknisi & permintaan penawaran, integrasi WhatsApp, Google Maps & Google Business Profile, SEO lokal Schema.org, Google Analytics + tracking konversi, manajemen pelanggan, serta laporan permintaan layanan di panel admin.',
          starting_price: 599000,
          demo_route: '/demo/serviceac',
          cover_image: '/assets/serviceac/hero-service.webp',
          tech_stack: JSON.stringify([
            'React & Tailwind CSS',
            'LocalBusiness SEO Schema',
            'GA4 & Conversion Tracking',
            'Google Maps & GBP',
            'MySQL Admin CRM & Report',
          ]),
          pages_included: JSON.stringify([
            'Landing Page Service AC & SEO Lokal',
            'Daftar Layanan & Kalkulator Estimasi Harga',
            'Booking Teknisi & Permintaan Penawaran',
            'Portfolio, Testimoni GBP & Google Maps',
            'Admin Dashboard, Manajemen Pelanggan & Laporan',
          ]),
          responsive_support: true,
          popularity_score: 108,
          is_featured: true,
          is_published: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);

      const [tpl] = await queryInterface.sequelize.query(
        "SELECT id FROM templates WHERE slug = 'serviceac' LIMIT 1",
        { type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (tpl) {
        await queryInterface.bulkInsert('template_features', [
          {
            template_id: tpl.id,
            feature_text: 'Kalkulator estimasi harga service AC otomatis (jenis AC, PK, jumlah unit, tambah freon)',
            sort_order: 0,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            template_id: tpl.id,
            feature_text: 'Form Booking Teknisi & Formulir Permintaan Penawaran B2B tersimpan ke MySQL + WhatsApp',
            sort_order: 1,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            template_id: tpl.id,
            feature_text: 'SEO Lokal (Schema HVACBusiness), integrasi Google Maps & Google Business Profile',
            sort_order: 2,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            template_id: tpl.id,
            feature_text: 'Google Analytics (GA4) + tracking konversi & Admin CRM Pelanggan serta Laporan Layanan (CSV)',
            sort_order: 3,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ]);
      }
    }

    // Seed initial services
    const now = new Date();
    const initialServices = [
      {
        name: 'Cuci AC Split (0.5 – 2 PK)',
        slug: 'cuci-ac-split',
        category: 'Perawatan',
        short_description:
          'Pencucian menyeluruh indoor & outdoor, pembersihan filter, evaporator, talang drainase, serta cek tekanan arus.',
        base_price: 75000,
        unit_label: '/unit',
        duration_minutes: 45,
        warranty_days: 30,
        image_url: '/assets/serviceac/svc-cuci.webp',
        is_popular: true,
        is_active: true,
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Isi / Tambah Freon R32 & R410A',
        slug: 'isi-freon-r32-r410a',
        category: 'Perbaikan',
        short_description:
          'Pengisian refrigeran murni sesuai standar tekanan pabrikan dilengkapi pengecekan kebocoran sambungan pipa.',
        base_price: 200000,
        unit_label: '/unit',
        duration_minutes: 40,
        warranty_days: 30,
        image_url: '/assets/serviceac/svc-freon.webp',
        is_popular: true,
        is_active: true,
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Perbaikan AC Tidak Dingin / Bocor / Error',
        slug: 'perbaikan-ac-error-bocor',
        category: 'Perbaikan',
        short_description:
          'Diagnosa kelistrikan, penggantian kapasitor, sensor thermistor, pompa drain, hingga penanganan modul inverter.',
        base_price: 150000,
        unit_label: '/jasa',
        duration_minutes: 60,
        warranty_days: 30,
        image_url: '/assets/serviceac/svc-perbaikan.webp',
        is_popular: false,
        is_active: true,
        sort_order: 3,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Bongkar Pasang AC Split',
        slug: 'bongkar-pasang-ac-split',
        category: 'Instalasi',
        short_description:
          'Pemindahan unit AC ke lokasi baru dengan pump-down aman, pemasangan presisi, dan vakum sistem.',
        base_price: 350000,
        unit_label: '/unit',
        duration_minutes: 90,
        warranty_days: 30,
        image_url: '/assets/serviceac/svc-bongkar.webp',
        is_popular: false,
        is_active: true,
        sort_order: 4,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Pasang AC Baru (Incl. Vakum)',
        slug: 'pasang-ac-baru',
        category: 'Instalasi',
        short_description:
          'Instalasi unit baru standar pabrikan, pemasangan bracket, bobok/jalur pipa rapi, dan uji dingin optimal.',
        base_price: 400000,
        unit_label: '/unit',
        duration_minutes: 90,
        warranty_days: 60,
        image_url: '/assets/serviceac/svc-pasang.webp',
        is_popular: true,
        is_active: true,
        sort_order: 5,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Kontrak Maintenance Kantor & Komersial',
        slug: 'kontrak-maintenance-komersial',
        category: 'Komersial',
        short_description:
          'Perawatan rutin terjadwal bulanan/triwulan untuk perkantoran, klinik, ruko, serta laporan checklist per unit.',
        base_price: 650000,
        unit_label: '/kunjungan',
        duration_minutes: 120,
        warranty_days: 30,
        image_url: '/assets/serviceac/svc-kontrak.webp',
        is_popular: false,
        is_active: true,
        sort_order: 6,
        created_at: now,
        updated_at: now,
      },
    ];
    await queryInterface.bulkInsert('serviceac_services', initialServices);

    // Seed initial portfolios
    await queryInterface.bulkInsert('serviceac_portfolios', [
      {
        title: 'Perawatan 14 Unit AC Split & Inverter Kantor Konsultan',
        client_type: 'Kantor',
        location: 'SCBD, Jakarta Selatan',
        service_done: 'Cuci Besar & Uji Tekan Freon',
        summary: 'Pengerjaan terjadwal akhir pekan tanpa mengganggu jam operasional kantor dengan laporan suhu per ruangan.',
        image_url: '/assets/serviceac/gal-servis-kantor.webp',
        completed_date: 'Desember 2026',
        is_published: true,
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Instalasi 4 Unit AC Split Baru Rumah Tinggal',
        client_type: 'Rumah Tinggal',
        location: 'Bintaro Sektor 9, Tangerang Selatan',
        service_done: 'Pasang AC Baru & Vakum Pipa',
        summary: 'Pemasangan pipa tembaga Hoda 0.6mm tertanam rapi dan uji kebocoran nitrogen sebelum serah terima.',
        image_url: '/assets/serviceac/gal-pasang-baru.webp',
        completed_date: 'Desember 2026',
        is_published: true,
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Overhaul & Penggantian Kompresor AC Standing Kafe',
        client_type: 'Ruko & Kafe',
        location: 'Kemang Raya, Jakarta Selatan',
        service_done: 'Perbaikan Kompresor & Isi Freon R32',
        summary: 'Penanganan cepat unit utama 3 PK yang mati mendadak sehingga area makan kembali sejuk sebelum jam makan malam.',
        image_url: '/assets/serviceac/gal-kompresor.webp',
        completed_date: 'November 2026',
        is_published: true,
        sort_order: 3,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Cuci Berkala & Sterilisasi Unit Apartemen Keluarga',
        client_type: 'Apartemen',
        location: 'Pondok Indah, Jakarta Selatan',
        service_done: 'Cuci AC Split & Pembersihan Drain',
        summary: 'Penggunaan terpal pelindung penuh sehingga dinding dan furnitur tetap bersih kering selama pengerjaan.',
        image_url: '/assets/serviceac/gal-cuci-rumah.webp',
        completed_date: 'November 2026',
        is_published: true,
        sort_order: 4,
        created_at: now,
        updated_at: now,
      },
    ]);

    // Seed initial testimonials
    await queryInterface.bulkInsert('serviceac_testimonials', [
      {
        customer_name: 'Hendra Wijaya',
        customer_role: 'Pemilik Rumah • Bintaro',
        service_name: 'Cuci AC Split & Tambah Freon',
        rating: 5,
        quote:
          'Teknisinya datang tepat waktu sesuai slot booking pagi. Pengerjaan bersih pakai plastik pelindung, harga juga pas sesuai kalkulator di website.',
        source: 'Google Review',
        is_published: true,
        created_at: now,
        updated_at: now,
      },
      {
        customer_name: 'Nadia Kartika',
        customer_role: 'Office Manager • Kuningan',
        service_name: 'Kontrak Maintenance Kantor',
        rating: 5,
        quote:
          'Sudah langganan maintenance 12 unit AC kantor kami setiap 3 bulan. Selalu ada laporan kondisi unit tertulis dan respon WhatsApp-nya cepat.',
        source: 'Google Review',
        is_published: true,
        created_at: now,
        updated_at: now,
      },
      {
        customer_name: 'Budi Santoso',
        customer_role: 'Pemilik Ruko • BSD',
        service_name: 'Bongkar Pasang AC Split',
        rating: 5,
        quote:
          'Pindah 3 unit AC ke ruko baru beres dalam setengah hari. Dikasih garansi 30 hari dan divakum sesuai SOP, langsung dingin maksimal.',
        source: 'Pelanggan Langsung',
        is_published: true,
        created_at: now,
        updated_at: now,
      },
    ]);

    // Seed initial sample customers & requests for CRM/Report showcase
    await queryInterface.bulkInsert('serviceac_customers', [
      {
        name: 'Hendra Wijaya',
        phone: '081288991100',
        email: 'hendra.w@example.com',
        address: 'Jl. Maleo Sektor 9 No. 12, Bintaro',
        area: 'Tangerang Selatan',
        customer_type: 'Personal',
        ac_units_count: 3,
        total_orders: 2,
        last_service_at: now,
        notes: 'Langganan cuci rutin tiap 3 bulan (Daikin 1 PK x3).',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'PT Maju Bersama Studio',
        phone: '081377665544',
        email: 'ga@majubersama.example.com',
        address: 'Gedung Graha Lt. 4, Jl. Rasuna Said, Kuningan',
        area: 'Jakarta Selatan',
        customer_type: 'Bisnis/Kantor',
        ac_units_count: 14,
        total_orders: 4,
        last_service_at: now,
        notes: 'Jadwal servis diutamakan hari Sabtu pagi.',
        created_at: now,
        updated_at: now,
      },
    ]);

    const [cust1] = await queryInterface.sequelize.query(
      "SELECT id FROM serviceac_customers WHERE phone = '081288991100' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const [cust2] = await queryInterface.sequelize.query(
      "SELECT id FROM serviceac_customers WHERE phone = '081377665544' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const [svcCuci] = await queryInterface.sequelize.query(
      "SELECT id FROM serviceac_services WHERE slug = 'cuci-ac-split' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const [svcKontrak] = await queryInterface.sequelize.query(
      "SELECT id FROM serviceac_services WHERE slug = 'kontrak-maintenance-komersial' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    await queryInterface.bulkInsert('serviceac_requests', [
      {
        request_code: 'SAC-2612-101',
        request_type: 'booking',
        customer_id: cust1 ? cust1.id : null,
        service_id: svcCuci ? svcCuci.id : null,
        customer_name: 'Hendra Wijaya',
        phone: '081288991100',
        email: 'hendra.w@example.com',
        address: 'Jl. Maleo Sektor 9 No. 12, Bintaro',
        area: 'Tangerang Selatan',
        service_name: 'Cuci AC Split (0.5 – 2 PK)',
        ac_type: 'Split Wall',
        pk_size: '1 PK',
        unit_count: 3,
        estimated_total: 225000,
        preferred_date: '2026-12-30',
        preferred_slot: '08.00-10.00',
        assigned_technician: 'Teknisi Arif & Riko',
        notes: 'Mohon bawa tangga lipat 2 meter.',
        status: 'Dijadwalkan',
        conversion_source: 'booking_form',
        created_at: now,
        updated_at: now,
      },
      {
        request_code: 'SAC-2612-102',
        request_type: 'quotation',
        customer_id: cust2 ? cust2.id : null,
        service_id: svcKontrak ? svcKontrak.id : null,
        customer_name: 'PT Maju Bersama Studio',
        phone: '081377665544',
        email: 'ga@majubersama.example.com',
        address: 'Gedung Graha Lt. 4, Jl. Rasuna Said, Kuningan',
        area: 'Jakarta Selatan',
        service_name: 'Kontrak Maintenance Kantor & Komersial',
        ac_type: 'Cassette',
        pk_size: '> 2 PK',
        unit_count: 14,
        estimated_total: 2450000,
        preferred_date: '2027-01-04',
        preferred_slot: '10.00-13.00',
        assigned_technician: 'Tim Komersial',
        notes: 'Butuh penawaran resmi PDF untuk kontrak 1 tahun.',
        status: 'Baru',
        conversion_source: 'quotation_form',
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('serviceac_conversion_events', [
      { event_name: 'estimator_calculate', source_section: 'estimator', meta_label: '3 unit Cuci AC Split', created_at: now },
      { event_name: 'booking_submit', source_section: 'booking_form', meta_label: 'SAC-2612-101', created_at: now },
      { event_name: 'quote_submit', source_section: 'quotation_form', meta_label: 'SAC-2612-102', created_at: now },
      { event_name: 'wa_click', source_section: 'hero_cta', meta_label: 'Konsultasi Cepat', created_at: now },
      { event_name: 'gbp_click', source_section: 'gbp_card', meta_label: 'Google Business Profile', created_at: now },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('serviceac_conversion_events');
    await queryInterface.dropTable('serviceac_requests');
    await queryInterface.dropTable('serviceac_customers');
    await queryInterface.dropTable('serviceac_testimonials');
    await queryInterface.dropTable('serviceac_portfolios');
    await queryInterface.dropTable('serviceac_services');
  },
};
