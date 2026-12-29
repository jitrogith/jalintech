'use strict';

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      "SELECT id FROM client_websites WHERE subdomain = 'carshowroom' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (existing.length > 0) {
      return;
    }

    const categories = await queryInterface.sequelize.query(
      "SELECT id FROM categories WHERE slug = 'automotive-motorcycle-dealer' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const categoryId = categories[0]?.id || 1;

    await queryInterface.bulkInsert('client_websites', [
      {
        category_id: categoryId,
        company_name: 'AutoPrime Car Showroom',
        subdomain: 'carshowroom',
        logo_url: null,
        address: 'Jl. Sultan Iskandar Muda No. 88, Arteri Pondok Indah, Jakarta Selatan 12240',
        email: 'sales@carshowroom.jalintech.com',
        phone: '081234567890',
        tagline: 'Showroom Mobil Bekas Berkualitas — Pilihan Multi-Merek Bergaransi',
        description:
          'Pilihan lengkap mobil bekas berkualitas dari berbagai merek favorit seperti Toyota, Suzuki, Mitsubishi, Honda, Mazda, BMW, Mercedes-Benz, hingga Volkswagen. Lulus inspeksi 160 titik, bebas tabrak & banjir, surat resmi terjamin.',
        is_published: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('client_websites', { subdomain: 'carshowroom' });
  },
};
