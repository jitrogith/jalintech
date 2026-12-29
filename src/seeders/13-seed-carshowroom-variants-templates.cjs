'use strict';

const VARIANTS = [
  {
    slug: 'carshowroom1',
    name: 'carshowroom1 (Mode Casual)',
    company_name: 'Garasi Santai Mobil',
    demo_route: '/demo/carshowroom1',
    cover_image: '/assets/carshowroom/mazda-cx5.jpg',
    short_description:
      'Template showroom mobil bekas bergaya santai & bersahabat (Mode Casual) dengan nuansa hangat, filter per merek, detail spek unit, kalkulator cicilan santai, peta lokasi, dan tombol Chat Kami via WhatsApp.',
    full_description:
      'Dirancang untuk showroom mobil bekas dengan pendekatan ramah dan kasual (Mode Casual). Menampilkan warna krem hangat dan aksen terakota, filter merek langsung (Toyota, Suzuki, Mitsubishi, dll.), rincian spek mudah dibaca, kalkulator cicilan santai, peta lokasi, serta panel admin mandiri.',
    tagline: 'Beli Mobil Bekas Berkualitas Nggak Pakai Ribet',
    custom_config: {
      header_jargon: 'Mode Casual • Garasi Mobil Pilihan',
      hero_badge: 'Cek Sepuasnya • Transparan Tanpa Ribet',
      hero_title: 'Cari Mobil Bekas Idaman dengan Santai & Transparan',
      business_hours: 'Buka Setiap Hari: 09.00 – 18.00 WIB',
      maps_embed_url: '',
      hero_image_url: '/assets/carshowroom/mazda-cx5.jpg',
      stat_1_title: 'Anti Ribet',
      stat_1_label: 'Tanya & Nego Santai',
      stat_2_title: 'Multi-Merek',
      stat_2_label: 'Toyota, Suzuki, BMW & lainnya',
      stat_3_title: 'DP Ringan',
      stat_3_label: 'Proses Kredit Cepat',
    },
    pages_included: [
      'Story Hero & Trust Chips',
      'Katalog Mobil Mode Casual per Merek',
      'Modal Detail & Spek Unit',
      'Simulasi Cicilan Santai',
      'Peta Garasi & Form Hubungi Kami',
    ],
  },
  {
    slug: 'carshowroom2',
    name: 'carshowroom2 (Mode Modern)',
    company_name: 'NexDrive Auto Studio',
    demo_route: '/demo/carshowroom2',
    cover_image: '/assets/carshowroom/bmw-320i.jpg',
    short_description:
      'Template showroom mobil bekas bergaya editorial arsitektural (Mode Modern) bernuansa galeri cerah kontras tinggi, filter merek presisi, tabel telemetri spek, studio kredit, dan peta lokasi.',
    full_description:
      'Template showroom berdesain arsitektural modern (Mode Modern) dengan latar galeri putih bersih, tipografi presisi, kartu katalog berstruktur tinggi, blok kalkulator kredit kontras gelap, peta showroom, serta halaman admin mandiri.',
    tagline: 'Curated Used Car Gallery & Inspection Studio',
    custom_config: {
      header_jargon: 'Mode Modern • Curated Auto Studio',
      hero_badge: 'Verified History • Studio Inspection Grade',
      hero_title: 'Kurasi Mobil Bekas dengan Standar Studio Modern',
      business_hours: 'Buka Setiap Hari: 09.00 – 18.00 WIB',
      maps_embed_url: '',
      hero_image_url: '/assets/carshowroom/bmw-320i.jpg',
      stat_1_title: '160 Titik',
      stat_1_label: 'Lulus Uji Inspeksi',
      stat_2_title: '100% Teruji',
      stat_2_label: 'Riwayat & Dokumen Resmi',
      stat_3_title: 'DP Ringan',
      stat_3_label: 'Proses Kredit Cepat',
    },
    pages_included: [
      'Architectural Studio Hero',
      'Matriks Merek & Katalog Presisi',
      'Modal Spesifikasi Lengkap',
      'Dark-Contrast Credit Studio',
      'Lokasi Studio & Form Hubungi Kami',
    ],
  },
  {
    slug: 'carshowroom3',
    name: 'carshowroom3 (Mode Umum)',
    company_name: 'Bursa Mobil Nusantara',
    demo_route: '/demo/carshowroom3',
    cover_image: '/assets/carshowroom/innova-zenix.jpg',
    short_description:
      'Template portal bursa mobil bekas bernuansa profesional umum (Mode Umum) dengan kotak pencarian langsung di hero, sidebar filter merek/bodi, perbandingan cicilan bertabel, dan peta showroom.',
    full_description:
      'Template portal showroom mobil bekas bergaya marketplace umum yang akrab bagi seluruh kalangan pembeli. Dilengkapi form pencari unit cepat di banner hero, sidebar filter merek & tipe bodi, tabel perbandingan angsuran tenor 12–60 bulan, peta lokasi showroom, serta admin mandiri.',
    tagline: 'Pusat Jual Beli Mobil Bekas Terpercaya & Lengkap',
    custom_config: {
      header_jargon: 'Mode Umum • Bursa Mobil Terpercaya',
      hero_badge: 'Stok Lengkap • Cash & Kredit Mudah',
      hero_title: 'Bursa Mobil Bekas Terpercaya untuk Keluarga & Bisnis',
      business_hours: 'Buka Setiap Hari: 09.00 – 18.00 WIB',
      maps_embed_url: '',
      hero_image_url: '/assets/carshowroom/innova-zenix.jpg',
      stat_1_title: '160 Titik',
      stat_1_label: 'Lulus Uji Inspeksi',
      stat_2_title: 'Multi-Merek',
      stat_2_label: 'Toyota, Suzuki, BMW & lainnya',
      stat_3_title: 'Tenor 1–5 Thn',
      stat_3_label: 'Perbandingan Cicilan Jelas',
    },
    pages_included: [
      'Banner Pencari Mobil Cepat',
      'Sidebar Filter & Katalog Marketplace',
      'Modal Detail & Spek Unit',
      'Tabel Perbandingan Kredit',
      'Peta Showroom & Kontak',
    ],
  },
];

module.exports = {
  async up(queryInterface) {
    const [cat] = await queryInterface.sequelize.query(
      "SELECT id FROM categories WHERE slug = 'automotive-motorcycle-dealer' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const categoryId = cat?.id || 1;

    for (let i = 0; i < VARIANTS.length; i += 1) {
      const v = VARIANTS[i];

      // 1. Seed client_websites entry
      const existingSite = await queryInterface.sequelize.query(
        'SELECT id FROM client_websites WHERE subdomain = :sub LIMIT 1',
        { replacements: { sub: v.slug }, type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (existingSite.length === 0) {
        await queryInterface.bulkInsert('client_websites', [
          {
            category_id: categoryId,
            company_name: v.company_name,
            subdomain: v.slug,
            logo_url: null,
            address: 'Jl. Sultan Iskandar Muda No. 88, Arteri Pondok Indah, Jakarta Selatan 12240',
            email: `sales@${v.slug}.jalintech.com`,
            phone: '081234567890',
            tagline: v.tagline,
            description:
              'Pilihan lengkap mobil bekas berkualitas dari berbagai merek favorit seperti Toyota, Suzuki, Mitsubishi, Honda, Mazda, BMW, Mercedes-Benz, hingga Volkswagen. Lulus inspeksi 160 titik, bebas tabrak & banjir, surat resmi terjamin.',
            custom_config: JSON.stringify(v.custom_config),
            is_published: true,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ]);
      }

      // 2. Seed templates entry
      const existingTpl = await queryInterface.sequelize.query(
        'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
        { replacements: { slug: v.slug }, type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (existingTpl.length === 0) {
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
              'React',
              'Tailwind CSS',
              'Interactive Credit Simulator',
              'Google Maps Embed',
              'MySQL Admin CRUD',
            ]),
            pages_included: JSON.stringify(v.pages_included),
            responsive_support: true,
            popularity_score: 102 + i,
            is_featured: true,
            is_published: true,
            created_at: new Date(),
            updated_at: new Date(),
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
              feature_text: 'Filter merek & model mobil pilihan (Toyota, Suzuki, Mitsubishi, BMW, dll.)',
              sort_order: 0,
              created_at: new Date(),
              updated_at: new Date(),
            },
            {
              template_id: createdTpl.id,
              feature_text: 'Listing unit mobil bekas dengan detail spesifikasi lengkap',
              sort_order: 1,
              created_at: new Date(),
              updated_at: new Date(),
            },
            {
              template_id: createdTpl.id,
              feature_text: 'Simulasi kredit interaktif & kontak langsung WhatsApp',
              sort_order: 2,
              created_at: new Date(),
              updated_at: new Date(),
            },
            {
              template_id: createdTpl.id,
              feature_text: 'Peta lokasi showroom & panel admin mandiri per template',
              sort_order: 3,
              created_at: new Date(),
              updated_at: new Date(),
            },
          ]);
        }
      }
    }
  },

  async down(queryInterface) {
    for (const v of VARIANTS) {
      await queryInterface.bulkDelete('templates', { slug: v.slug });
      await queryInterface.bulkDelete('client_websites', { subdomain: v.slug });
    }
  },
};
