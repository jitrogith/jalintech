'use strict';

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'rs-sehat-sentosa' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );
    if (existing.length > 0) return;

    const [cat] = await queryInterface.sequelize.query(
      "SELECT id FROM categories WHERE slug = 'healthcare-clinic' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (!cat) return;

    await queryInterface.bulkInsert('templates', [
      {
        category_id: cat.id,
        name: 'RS Sehat Sentosa',
        slug: 'rs-sehat-sentosa',
        short_description:
          'Hospital & clinic portal with on-duty doctor schedules, room & tariff availability, insurance partners, specialist directory, documentation gallery, and WhatsApp registration.',
        full_description:
          'Comprehensive healthcare & clinic website featuring an emergency/on-duty doctor summary bar, inpatient room rates, specialist directory carousel, poliklinik showcase, documentation gallery, insurance partner strip, and FAQ.',
        starting_price: 4500000,
        demo_route: '/demo/klinik',
        cover_image: '/assets/klinik/hero-doctor.webp',
        tech_stack: JSON.stringify(['React', 'Tailwind CSS', 'Doctor Directory', 'Responsive UI']),
        pages_included: JSON.stringify([
          'Hospital Hero & On-Duty Widget',
          'Inpatient Rooms & Tariffs',
          'Specialist Directory',
          'Poliklinik & Gallery',
          'FAQ & Health Articles',
        ]),
        responsive_support: true,
        popularity_score: 98,
        is_featured: true,
        is_published: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    const [created] = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'rs-sehat-sentosa' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    if (created) {
      await queryInterface.bulkInsert('template_features', [
        {
          template_id: created.id,
          feature_text: 'On-duty doctor schedule & emergency quick summary',
          sort_order: 0,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Inpatient room classes & transparent daily tariffs',
          sort_order: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Specialist carousel, gallery lightbox & poliklinik grid',
          sort_order: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Mobile-responsive layout with WhatsApp registration',
          sort_order: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('templates', { slug: 'rs-sehat-sentosa' }, {});
  },
};
