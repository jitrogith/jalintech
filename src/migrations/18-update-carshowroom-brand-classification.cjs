'use strict';

const UPDATED_CUSTOM_CONFIG = {
  header_jargon: 'Used Car Showroom • Multi-Brand Pilihan',
  hero_badge: 'Inspeksi 160 Titik • Bebas Tabrak & Banjir',
  hero_title: 'Showroom Mobil Bekas Pilihan Multi-Merek Terpercaya',
  business_hours: 'Buka Setiap Hari: 09.00 – 18.00 WIB',
  maps_embed_url: '',
  hero_image_url: '/assets/carshowroom/hero-showroom.jpg',
  stat_1_title: '160 Titik',
  stat_1_label: 'Lulus Uji Inspeksi',
  stat_2_title: 'Multi-Merek',
  stat_2_label: 'Toyota, Suzuki, BMW & lainnya',
  stat_3_title: 'DP Ringan',
  stat_3_label: 'Proses Kredit Cepat',
};

module.exports = {
  async up(queryInterface) {
    // 1. Add Suzuki brand if missing
    const [existingSuzuki] = await queryInterface.sequelize.query(
      "SELECT id FROM car_brands WHERE name = 'Suzuki' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    let suzukiId = existingSuzuki?.id;
    if (!suzukiId) {
      await queryInterface.bulkInsert('car_brands', [
        {
          name: 'Suzuki',
          origin: 'Jepang',
          is_active: true,
          sort_order: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
      const [inserted] = await queryInterface.sequelize.query(
        "SELECT id FROM car_brands WHERE name = 'Suzuki' LIMIT 1",
        { type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      suzukiId = inserted?.id;
    }

    // 2. Add XL7 Alpha Hybrid model & listing if missing
    if (suzukiId) {
      const [existingModel] = await queryInterface.sequelize.query(
        "SELECT id FROM car_models WHERE car_brand_id = :brandId AND name = 'XL7 Alpha Hybrid' LIMIT 1",
        {
          replacements: { brandId: suzukiId },
          type: queryInterface.sequelize.QueryTypes.SELECT,
        }
      );
      let modelId = existingModel?.id;
      if (!modelId) {
        await queryInterface.bulkInsert('car_models', [
          {
            car_brand_id: suzukiId,
            name: 'XL7 Alpha Hybrid',
            body_type: 'SUV',
            is_active: true,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ]);
        const [insertedModel] = await queryInterface.sequelize.query(
          "SELECT id FROM car_models WHERE car_brand_id = :brandId AND name = 'XL7 Alpha Hybrid' LIMIT 1",
          {
            replacements: { brandId: suzukiId },
            type: queryInterface.sequelize.QueryTypes.SELECT,
          }
        );
        modelId = insertedModel?.id;
      }

      if (modelId) {
        const [existingListing] = await queryInterface.sequelize.query(
          "SELECT id FROM car_listings WHERE car_brand_id = :brandId AND car_model_id = :modelId LIMIT 1",
          {
            replacements: { brandId: suzukiId, modelId },
            type: queryInterface.sequelize.QueryTypes.SELECT,
          }
        );
        if (!existingListing) {
          await queryInterface.bulkInsert('car_listings', [
            {
              car_brand_id: suzukiId,
              car_model_id: modelId,
              title: 'Suzuki XL7 Alpha Smart Hybrid',
              year: 2023,
              price: 248000000,
              mileage: '14.500 km',
              transmission: 'Automatic',
              transmission_detail: 'Automatic 4-Speed',
              engine: '1.462 cc K15B Smart Hybrid',
              fuel: 'Hybrid',
              color: 'Savanna Ivory / Black Two-Tone',
              tax_until: '09 / 2027',
              plate_type: 'B Genap — Bekasi',
              body_type: 'SUV',
              badge: 'Irit & Terawat',
              image_url: '/assets/carshowroom/suzuki-xl7.jpg',
              highlights: JSON.stringify([
                'Teknologi SHVS Smart Hybrid irit bahan bakar & responsif',
                'Smart E-Mirror dengan kamera rekam depan & belakang',
                'Kilometer rendah, servis rutin bengkel resmi Suzuki',
              ]),
              is_available: true,
              is_published: true,
              sort_order: 6,
              created_at: new Date(),
              updated_at: new Date(),
            },
          ]);
        }
      }
    }

    // 3. Update carshowroom site defaults to multi-brand copy
    await queryInterface.sequelize.query(
      `UPDATE client_websites
       SET tagline = :tagline,
           description = :desc,
           custom_config = :cfg,
           updated_at = NOW()
       WHERE subdomain = 'carshowroom'`,
      {
        replacements: {
          tagline: 'Showroom Mobil Bekas Berkualitas — Pilihan Multi-Merek Bergaransi',
          desc: 'Pilihan lengkap mobil bekas berkualitas dari berbagai merek favorit seperti Toyota, Suzuki, Mitsubishi, Honda, Mazda, BMW, Mercedes-Benz, hingga Volkswagen. Lulus inspeksi 160 titik, bebas tabrak & banjir, surat resmi terjamin.',
          cfg: JSON.stringify(UPDATED_CUSTOM_CONFIG),
        },
      }
    );

    // 4. Update autoprime-car-showroom template catalog text
    await queryInterface.sequelize.query(
      `UPDATE templates
       SET short_description = :shortDesc,
           full_description = :fullDesc,
           pages_included = :pages,
           updated_at = NOW()
       WHERE slug = 'autoprime-car-showroom'`,
      {
        replacements: {
          shortDesc:
            'Website showroom mobil bekas multi-merek (Toyota, Suzuki, Mitsubishi, Honda, BMW, dll.) lengkap dengan filter merek/tipe, detail spesifikasi unit, simulasi kredit, peta lokasi, dan tombol WhatsApp langsung.',
          fullDesc:
            'Dirancang khusus untuk showroom dan dealer mobil bekas modern lintas merek seperti Toyota, Suzuki, Mitsubishi, Honda, Mazda, BMW, Mercedes-Benz, dan lainnya. Dilengkapi klasifikasi per merek, filter tipe/model & bodi dinamis, modal detail spesifikasi lengkap, kalkulator simulasi kredit interaktif yang terhubung ke WhatsApp sales, embed peta lokasi showroom, serta halaman admin mandiri.',
          pages: JSON.stringify([
            'Showroom Hero & Pilihan Merek',
            'Katalog Mobil per Merek & Tipe',
            'Modal Detail & Spek Unit',
            'Simulasi Kredit Interaktif',
            'Peta Lokasi & Kontak WA Sales',
          ]),
        },
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query('SELECT 1');
  },
};
