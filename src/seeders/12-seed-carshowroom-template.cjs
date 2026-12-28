'use strict';

module.exports = {
  async up(queryInterface) {
    const slug = 'autoprime-car-showroom';
    const existing = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );
    if (existing.length > 0) return;

    const [cat] = await queryInterface.sequelize.query(
      "SELECT id FROM categories WHERE slug = 'automotive-motorcycle-dealer' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (!cat) return;

    await queryInterface.bulkInsert('templates', [
      {
        category_id: cat.id,
        name: 'AutoPrime Car Showroom',
        slug,
        short_description:
          'Website showroom mobil bekas Jepang & Eropa lengkap dengan katalog berfilter merek/tipe, detail spesifikasi unit, simulasi kredit interaktif, peta lokasi, dan tombol WhatsApp langsung ke sales.',
        full_description:
          'Dirancang khusus untuk showroom dan dealer mobil bekas modern (merek Jepang & Eropa). Dilengkapi filter asal pabrikan, merek, dan model dinamis, modal detail spesifikasi lengkap, kalkulator simulasi kredit interaktif yang terhubung ke WhatsApp sales, embed peta lokasi showroom, serta halaman admin dinamis untuk CRUD merek, tipe mobil, stok unit, logo, dan jargon showroom.',
        starting_price: 4500000,
        demo_route: '/demo/carshowroom',
        cover_image: '/assets/carshowroom/hero-showroom.jpg',
        tech_stack: JSON.stringify([
          'React',
          'Tailwind CSS',
          'Interactive Credit Simulator',
          'Google Maps Embed',
          'MySQL Admin CRUD',
        ]),
        pages_included: JSON.stringify([
          'Showroom Hero & Shortcut Merek',
          'Katalog Mobil Jepang & Eropa',
          'Modal Detail & Spek Unit',
          'Simulasi Kredit Interaktif',
          'Peta Lokasi & Kontak WA Sales',
        ]),
        responsive_support: true,
        popularity_score: 101,
        is_featured: true,
        is_published: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    const [created] = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    if (created) {
      await queryInterface.bulkInsert('template_features', [
        {
          template_id: created.id,
          feature_text: 'Filter merek & model mobil terkenal Jepang dan Eropa',
          sort_order: 0,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Listing unit mobil bekas dengan modal detail spesifikasi lengkap',
          sort_order: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Simulasi kredit interaktif & kontak langsung WhatsApp sales/pemilik',
          sort_order: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Google Maps lokasi showroom & panel admin dinamis untuk CRUD produk/branding',
          sort_order: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('templates', { slug: 'autoprime-car-showroom' });
  },
};
