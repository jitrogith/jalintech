'use strict';

const DEFAULT_CUSTOM_CONFIG = {
  header_jargon: 'Used Car Showroom • Jepang & Eropa',
  hero_badge: 'Inspeksi 160 Titik • Bebas Tabrak & Banjir',
  hero_title: 'Showroom Mobil Bekas Jepang & Eropa Terpercaya',
  business_hours: 'Buka Setiap Hari: 09.00 – 18.00 WIB',
  maps_embed_url: '',
  hero_image_url: '/assets/carshowroom/hero-showroom.jpg',
  stat_1_title: '160 Titik',
  stat_1_label: 'Lulus Uji Inspeksi',
  stat_2_title: 'Jepang & Eropa',
  stat_2_label: 'Merek Ternama',
  stat_3_title: 'DP Ringan',
  stat_3_label: 'Proses Kredit Cepat',
};

const SEED_BRANDS = [
  { name: 'Toyota', origin: 'Jepang', sort_order: 1 },
  { name: 'Honda', origin: 'Jepang', sort_order: 2 },
  { name: 'Mazda', origin: 'Jepang', sort_order: 3 },
  { name: 'Mitsubishi', origin: 'Jepang', sort_order: 4 },
  { name: 'BMW', origin: 'Eropa', sort_order: 5 },
  { name: 'Mercedes-Benz', origin: 'Eropa', sort_order: 6 },
  { name: 'Volkswagen', origin: 'Eropa', sort_order: 7 },
];

const SEED_LISTINGS = [
  {
    brand: 'BMW',
    model: '320i M Sport (G20)',
    body_type: 'Sedan',
    title: 'BMW 320i M Sport G20',
    year: 2021,
    price: 745000000,
    mileage: '26.300 km',
    transmission: 'Automatic',
    transmission_detail: 'Steptronic 8-Speed',
    engine: '1.998 cc TwinPower Turbo',
    fuel: 'Bensin',
    color: 'Sapphire Blue Metallic',
    tax_until: '10 / 2027',
    plate_type: 'B Genap — Jakarta Selatan',
    badge: 'Eropa Favorit',
    image_url: '/assets/carshowroom/bmw-320i.jpg',
    highlights: [
      'Service record resmi BMW Indonesia lengkap',
      'Paket M Sport Aerodynamics, Sunroof, Apple CarPlay',
      'Bebas tabrak, bebas banjir, kunci serep & faktur lengkap',
    ],
  },
  {
    brand: 'Mercedes-Benz',
    model: 'C300 AMG Line',
    body_type: 'Sedan',
    title: 'Mercedes-Benz C300 AMG Line',
    year: 2020,
    price: 695000000,
    mileage: '33.900 km',
    transmission: 'Automatic',
    transmission_detail: '9G-TRONIC 9-Speed',
    engine: '1.991 cc Turbocharged',
    fuel: 'Bensin',
    color: 'Obsidian Black',
    tax_until: '04 / 2027',
    plate_type: 'B Ganjil — Jakarta Pusat',
    badge: 'Low KM',
    image_url: '/assets/carshowroom/mercedes-c300.jpg',
    highlights: [
      'Panoramic Sunroof, Burmester Surround Sound, Ambient Light',
      'Velg AMG 18 inci, ban Michelin baru',
      'Riwayat perawatan dealer resmi Mercedes-Benz',
    ],
  },
  {
    brand: 'Volkswagen',
    model: 'Tiguan Allspace 1.4 TSI',
    body_type: 'SUV',
    title: 'Volkswagen Tiguan Allspace 7-Seater',
    year: 2022,
    price: 535000000,
    mileage: '21.700 km',
    transmission: 'Automatic',
    transmission_detail: 'DSG 6-Speed Dual Clutch',
    engine: '1.395 cc TSI Turbo',
    fuel: 'Bensin',
    color: 'Platinum Grey Metallic',
    tax_until: '07 / 2027',
    plate_type: 'B Genap — Tangerang Selatan',
    badge: 'SUV Eropa 7-Seater',
    image_url: '/assets/carshowroom/vw-tiguan.jpg',
    highlights: [
      'Konfigurasi 3 baris (7 penumpang), bagasi elektrik',
      'Digital Cockpit, kamera 360, Park Assist',
      'Tangan pertama dari baru, pajak panjang',
    ],
  },
  {
    brand: 'Toyota',
    model: 'Fortuner 2.4 VRZ GR Sport',
    body_type: 'SUV',
    title: 'Toyota Fortuner 2.4 VRZ GR Sport',
    year: 2022,
    price: 495000000,
    mileage: '31.400 km',
    transmission: 'Automatic',
    transmission_detail: 'Automatic 6-Speed + Paddle Shift',
    engine: '2.393 cc 2GD-FTV Diesel',
    fuel: 'Diesel',
    color: 'Super White',
    tax_until: '08 / 2027',
    plate_type: 'B Ganjil — Jakarta Selatan',
    badge: 'Best Seller',
    image_url: '/assets/rentcar/fortuner.webp',
    highlights: [
      'Bodykit GR Sport original, Power Back Door',
      'Mesin diesel bertenaga dan sangat irit solar',
      'Buku servis Auto2000 tercatat rapi sejak baru',
    ],
  },
  {
    brand: 'Toyota',
    model: 'Kijang Innova Zenix V Hybrid',
    body_type: 'MPV',
    title: 'Toyota Kijang Innova Zenix V Hybrid',
    year: 2023,
    price: 475000000,
    mileage: '19.200 km',
    transmission: 'Automatic',
    transmission_detail: 'e-CVT Hybrid',
    engine: '1.987 cc M20A-FXS Hybrid',
    fuel: 'Hybrid',
    color: 'Attitude Grey Metallic',
    tax_until: '05 / 2027',
    plate_type: 'B Genap — Bekasi',
    badge: 'Irit Hybrid',
    image_url: '/assets/carshowroom/innova-zenix.jpg',
    highlights: [
      'Konsumsi BBM sangat hemat hingga 19–22 km/liter',
      'Garansi baterai hybrid resmi Toyota masih aktif',
      'Captain seat nyaman untuk perjalanan keluarga',
    ],
  },
  {
    brand: 'Honda',
    model: 'CR-V 1.5 Turbo Prestige',
    body_type: 'SUV',
    title: 'Honda CR-V 1.5 Turbo Prestige',
    year: 2021,
    price: 428000000,
    mileage: '38.500 km',
    transmission: 'Automatic',
    transmission_detail: 'CVT Earth Dreams',
    engine: '1.498 cc VTEC Turbo',
    fuel: 'Bensin',
    color: 'Platinum White Pearl',
    tax_until: '11 / 2026',
    plate_type: 'B Ganjil — Jakarta Barat',
    badge: 'Honda Sensing',
    image_url: '/assets/carshowroom/honda-crv.jpg',
    highlights: [
      'Dilengkapi Panoramic Sunroof & Honda Sensing lengkap',
      'Jok kulit elektrik & kabin sangat senyap',
      'Lulus inspeksi 160 titik tanpa bekas cat ulang',
    ],
  },
  {
    brand: 'Mazda',
    model: 'CX-5 Kuro Edition',
    body_type: 'SUV',
    title: 'Mazda CX-5 2.5L Kuro Edition',
    year: 2022,
    price: 465000000,
    mileage: '24.800 km',
    transmission: 'Automatic',
    transmission_detail: 'Skyactiv-Drive 6-Speed',
    engine: '2.488 cc Skyactiv-G',
    fuel: 'Bensin',
    color: 'Soul Red Crystal',
    tax_until: '09 / 2027',
    plate_type: 'B Genap — Jakarta Timur',
    badge: 'Sunroof + Bose',
    image_url: '/assets/carshowroom/mazda-cx5.jpg',
    highlights: [
      'Audio BOSE 10-speaker, Head-Up Display, i-Activsense',
      'Interior kulit terakota / hitam terawat seperti baru',
      'Performa halus dan handling terbaik di kelasnya',
    ],
  },
  {
    brand: 'Mitsubishi',
    model: 'Pajero Sport Dakar 4x2',
    body_type: 'SUV',
    title: 'Mitsubishi Pajero Sport Dakar 4x2',
    year: 2021,
    price: 482000000,
    mileage: '42.100 km',
    transmission: 'Automatic',
    transmission_detail: 'Automatic 8-Speed',
    engine: '2.442 cc 4N15 MIVEC Turbo',
    fuel: 'Diesel',
    color: 'Jet Black Mica',
    tax_until: '06 / 2027',
    plate_type: 'B Ganjil — Depok',
    badge: 'Sunroof Dakar',
    image_url: '/assets/rentcar/pajero.webp',
    highlights: [
      'Model facelift lampu depan dynamic shield, Sunroof',
      'Kaki-kaki senyap, siap pakai luar kota',
      'Surat-surat BPKB, STNK, faktur asli terverifikasi',
    ],
  },
  {
    brand: 'Toyota',
    model: 'Corolla Altis 1.8 V',
    body_type: 'Sedan',
    title: 'Toyota Corolla Altis 1.8 V Sedan',
    year: 2020,
    price: 339000000,
    mileage: '35.600 km',
    transmission: 'Automatic',
    transmission_detail: 'CVT 7-Speed Sequential',
    engine: '1.798 cc 2ZR-FE',
    fuel: 'Bensin',
    color: 'Celestite Grey',
    tax_until: '03 / 2027',
    plate_type: 'B Genap — Jakarta Selatan',
    badge: 'Sedan Eksekutif',
    image_url: '/assets/rentcar/altis.webp',
    highlights: [
      'Platform TNGA nyaman, suspensi empuk & stabil',
      'Toyota Safety Sense, Blind Spot Monitor, Head-Up Display',
      'Harga bersahabat dengan kualitas sedan premium',
    ],
  },
];

module.exports = {
  async up(queryInterface) {
    // 1. Ensure carshowroom custom_config is initialized
    await queryInterface.sequelize.query(
      "UPDATE client_websites SET custom_config = :cfg WHERE subdomain = 'carshowroom' AND (custom_config IS NULL OR JSON_LENGTH(custom_config) = 0)",
      { replacements: { cfg: JSON.stringify(DEFAULT_CUSTOM_CONFIG) } }
    );

    // 2. Seed brands idempotently
    for (const b of SEED_BRANDS) {
      const existingBrand = await queryInterface.sequelize.query(
        'SELECT id FROM car_brands WHERE name = :name LIMIT 1',
        { replacements: { name: b.name }, type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (existingBrand.length === 0) {
        await queryInterface.bulkInsert('car_brands', [
          { ...b, is_active: true, created_at: new Date(), updated_at: new Date() },
        ]);
      }
    }

    const brandRows = await queryInterface.sequelize.query('SELECT id, name FROM car_brands', {
      type: queryInterface.sequelize.QueryTypes.SELECT,
    });
    const brandMap = Object.fromEntries(brandRows.map((r) => [r.name, r.id]));

    // 3. Seed models idempotently
    for (const item of SEED_LISTINGS) {
      const brandId = brandMap[item.brand];
      if (!brandId) continue;
      const existingModel = await queryInterface.sequelize.query(
        'SELECT id FROM car_models WHERE car_brand_id = :brandId AND name = :name LIMIT 1',
        {
          replacements: { brandId, name: item.model },
          type: queryInterface.sequelize.QueryTypes.SELECT,
        }
      );
      if (existingModel.length === 0) {
        await queryInterface.bulkInsert('car_models', [
          {
            car_brand_id: brandId,
            name: item.model,
            body_type: item.body_type,
            is_active: true,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ]);
      }
    }

    // 4. Seed car_listings only if empty
    const existingListings = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS cnt FROM car_listings',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (Number(existingListings[0]?.cnt || 0) === 0) {
      const modelRows = await queryInterface.sequelize.query(
        'SELECT id, car_brand_id, name FROM car_models',
        { type: queryInterface.sequelize.QueryTypes.SELECT }
      );

      for (let i = 0; i < SEED_LISTINGS.length; i += 1) {
        const item = SEED_LISTINGS[i];
        const brandId = brandMap[item.brand];
        const modelRow = modelRows.find(
          (m) => m.car_brand_id === brandId && m.name === item.model
        );
        if (!brandId || !modelRow) continue;

        await queryInterface.bulkInsert('car_listings', [
          {
            car_brand_id: brandId,
            car_model_id: modelRow.id,
            title: item.title,
            year: item.year,
            price: item.price,
            mileage: item.mileage,
            transmission: item.transmission,
            transmission_detail: item.transmission_detail,
            engine: item.engine,
            fuel: item.fuel,
            color: item.color,
            tax_until: item.tax_until,
            plate_type: item.plate_type,
            body_type: item.body_type,
            badge: item.badge,
            image_url: item.image_url,
            highlights: JSON.stringify(item.highlights),
            is_available: true,
            is_published: true,
            sort_order: i + 1,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ]);
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('car_listings', null, {});
    await queryInterface.bulkDelete('car_models', null, {});
    await queryInterface.bulkDelete('car_brands', null, {});
  },
};
