'use strict';

const VARIANTS = [
  {
    slug: 'serviceac1',
    name: 'serviceac1',
    company_name: 'SejukRumah AC Care',
    demo_route: '/demo/serviceac1',
    cover_image: '/assets/serviceac/gal-cuci-rumah.webp',
    popularity_score: 111,
    short_description:
      'Template Service AC bergaya Home-Care hangat (Bento Split Hero, daftar layanan checklist interaktif, estimasi biaya cepat, booking teknisi, CRM pelanggan, SEO lokal & GA4).',
    full_description:
      'Dirancang untuk layanan service AC rumahan dan apartemen dengan nuansa ramah dan nyaman. Menampilkan tata letak bento split, daftar layanan model baris terstruktur, kalkulator estimasi cepat, booking teknisi & penawaran B2B, Google Business Profile, Google Maps, manajemen pelanggan CRM, dan laporan layanan.',
    tagline: 'Teknisi AC Ramah & Bersih untuk Kenyamanan Keluarga di Rumah',
    custom_config: {
      header_jargon: 'Layanan AC Rumah Tangga & Apartemen',
      hero_badge_enabled: true,
      hero_badge_text: 'Garansi Resmi 30 Hari • Teknisi Berpengalaman & Rapi',
      theme_color: '#d97706',
      hero_image_url: '/assets/serviceac/gal-cuci-rumah.webp',
      gbp_place_name: 'SejukRumah AC Care Official',
      seo_title: 'serviceac1 — Jasa Service AC Rumah & Apartemen Bergaransi',
    },
  },
  {
    slug: 'serviceac2',
    name: 'serviceac2',
    company_name: 'AeroCool Technical Studio',
    demo_route: '/demo/serviceac2',
    cover_image: '/assets/serviceac/gal-servis-kantor.webp',
    popularity_score: 110,
    short_description:
      'Template Service AC & HVAC bergaya Editorial Teknis Modern (tabel spesifikasi layanan, estimator presisi, penawaran B2B gedung, Google Maps, GBP, CRM & GA4).',
    full_description:
      'Template berdesain arsitektural bersih bergaya technical studio untuk kontraktor HVAC dan service AC komersial/perkantoran. Dilengkapi matriks tarif & durasi, kalkulator estimasi terperinci, formulir penawaran kontrak & booking teknisi, SEO lokal Schema HVACBusiness, serta dashboard admin terintegrasi.',
    tagline: 'Precision HVAC Maintenance, Diagnostics & Commercial Cooling',
    custom_config: {
      header_jargon: 'Commercial & Residential HVAC Engineering',
      hero_badge_enabled: true,
      hero_badge_text: 'ISO-Grade Diagnostics • Garansi 30 Hari & Faktur Resmi',
      theme_color: '#1d4ed8',
      hero_image_url: '/assets/serviceac/gal-servis-kantor.webp',
      gbp_place_name: 'AeroCool Technical Studio Workshop',
      seo_title: 'serviceac2 — Kontraktor HVAC & Service AC Kantor Terpercaya',
    },
  },
  {
    slug: 'serviceac3',
    name: 'serviceac3',
    company_name: 'BursaServiceAC Express',
    demo_route: '/demo/serviceac3',
    cover_image: '/assets/serviceac/gal-pasang-baru.webp',
    popularity_score: 109,
    short_description:
      'Template Portal Marketplace Jasa Service AC (kolom pencarian & estimator langsung di hero, sidebar filter layanan, booking cepat, Google Maps, GBP, CRM & GA4).',
    full_description:
      'Template portal on-demand express yang memudahkan pelanggan mencari layanan berdasarkan keluhan atau area, langsung mengecek simulasi tarif, dan melakukan booking teknisi maupun permintaan penawaran dalam hitungan detik, lengkap dengan portal admin mandiri.',
    tagline: 'Portal Pesan Teknisi AC On-Demand — Cepat, Jelas & Terjamin',
    custom_config: {
      header_jargon: 'Portal Service AC Express & Terjamin',
      hero_badge_enabled: true,
      hero_badge_text: 'Siaga Harian Jabodetabek • Harga Transparan Sejak Awal',
      theme_color: '#0d9488',
      hero_image_url: '/assets/serviceac/gal-pasang-baru.webp',
      gbp_place_name: 'BursaServiceAC Express Hub',
      seo_title: 'serviceac3 — Portal Booking Service AC Express & Penawaran',
    },
  },
];

module.exports = {
  async up(queryInterface) {
    // 1. Rename existing serviceac -> serviceac4
    await queryInterface.sequelize.query(
      `UPDATE templates SET name = 'serviceac4' WHERE slug = 'serviceac'`
    );
    await queryInterface.sequelize.query(
      `UPDATE client_websites SET company_name = 'serviceac4' WHERE subdomain = 'serviceac'`
    );

    const [cat] = await queryInterface.sequelize.query(
      "SELECT id FROM categories WHERE slug = 'professional-services' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const categoryId = cat ? cat.id : 1;

    const now = new Date();

    for (const v of VARIANTS) {
      // client_websites
      const [existingSite] = await queryInterface.sequelize.query(
        'SELECT id FROM client_websites WHERE subdomain = :sub LIMIT 1',
        { replacements: { sub: v.slug }, type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (!existingSite) {
        await queryInterface.bulkInsert('client_websites', [
          {
            category_id: categoryId,
            company_name: v.company_name,
            subdomain: v.slug,
            logo_url: null,
            address: 'Jl. Kesehatan Raya No. 45, Bintaro, Jakarta Selatan 12330',
            email: `halo@${v.slug}.jalintech.com`,
            phone: '081234567890',
            tagline: v.tagline,
            description:
              'Layanan cuci AC, isi freon R32/R410A, bongkar pasang, dan perbaikan AC bergaransi 30 hari dengan teknisi berpengalaman serta pelaporan transparan.',
            custom_config: JSON.stringify({
              ...v.custom_config,
              show_header: true,
              show_hero: true,
              show_services: true,
              show_estimator: true,
              show_booking: true,
              show_portfolio: true,
              show_testimonials: true,
              show_location: true,
              show_footer: true,
              local_city: 'Jakarta Selatan & Jabodetabek',
              service_areas:
                'Jakarta Selatan, Jakarta Barat, Jakarta Pusat, Tangerang Selatan, Depok, Bekasi',
              business_hours: 'Senin – Minggu: 07.30 – 21.00 WIB (Siaga Darurat 24 Jam)',
              google_maps_embed_url: '',
              google_maps_link: 'https://maps.google.com/?q=Bintaro+Jakarta+Selatan',
              gbp_profile_url:
                'https://www.google.com/maps/search/?api=1&query=service+ac+jakarta+selatan',
              gbp_rating: '4.9',
              gbp_review_count: '340',
              gbp_verified: true,
              ga_measurement_id: '',
              tracking_enabled: true,
              seo_description: v.short_description,
              seo_keywords:
                'service ac jakarta, cuci ac terdekat, isi freon r32, pasang ac split, booking teknisi ac',
            }),
            is_published: true,
            created_at: now,
            updated_at: now,
          },
        ]);
      }

      // templates
      const [existingTpl] = await queryInterface.sequelize.query(
        'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
        { replacements: { slug: v.slug }, type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (!existingTpl) {
        await queryInterface.bulkInsert('templates', [
          {
            category_id: categoryId,
            name: v.name,
            slug: v.slug,
            short_description: v.short_description,
            full_description: v.full_description,
            starting_price: 599000,
            demo_route: v.demo_route,
            cover_image: v.cover_image,
            tech_stack: JSON.stringify([
              'React & Tailwind CSS',
              'LocalBusiness SEO Schema',
              'GA4 & Conversion Tracking',
              'Google Maps & GBP',
              'MySQL Admin CRM & Report',
            ]),
            pages_included: JSON.stringify([
              'Landing Page Service AC & SEO Lokal',
              'Daftar Layanan & Estimasi Harga',
              'Booking Teknisi & Permintaan Penawaran',
              'Portofolio, Testimoni GBP & Google Maps',
              'Admin CRM Pelanggan, Laporan & Tema Warna',
            ]),
            responsive_support: true,
            popularity_score: v.popularity_score,
            is_featured: true,
            is_published: true,
            created_at: now,
            updated_at: now,
          },
        ]);

        const [createdTpl] = await queryInterface.sequelize.query(
          'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
          { replacements: { slug: v.slug }, type: queryInterface.sequelize.QueryTypes.SELECT }
        );
        if (createdTpl) {
          await queryInterface.bulkInsert('template_features', [
            {
              template_id: createdTpl.id,
              feature_text: 'Desain UI/UX unik khusus bisnis Service AC & HVAC responsif mobile',
              sort_order: 0,
              created_at: now,
              updated_at: now,
            },
            {
              template_id: createdTpl.id,
              feature_text: 'Kalkulator estimasi harga, booking teknisi & formulir penawaran ke MySQL',
              sort_order: 1,
              created_at: now,
              updated_at: now,
            },
            {
              template_id: createdTpl.id,
              feature_text: 'SEO Lokal (HVACBusiness), Google Maps, Google Business Profile & GA4',
              sort_order: 2,
              created_at: now,
              updated_at: now,
            },
            {
              template_id: createdTpl.id,
              feature_text: 'Dashboard Admin mandiri: Tema warna, on/off part web, CRM & laporan CSV',
              sort_order: 3,
              created_at: now,
              updated_at: now,
            },
          ]);
        }
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      `UPDATE templates SET name = 'serviceac' WHERE slug = 'serviceac'`
    );
    await queryInterface.sequelize.query(
      `UPDATE client_websites SET company_name = 'serviceac' WHERE subdomain = 'serviceac'`
    );
    await queryInterface.bulkDelete('templates', { slug: ['serviceac1', 'serviceac2', 'serviceac3'] });
    await queryInterface.bulkDelete('client_websites', {
      subdomain: ['serviceac1', 'serviceac2', 'serviceac3'],
    });
  },
};
