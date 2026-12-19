'use strict';

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'kantor-notaris-larasati-wibowo' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );
    if (existing.length > 0) return;

    const [cat] = await queryInterface.sequelize.query(
      "SELECT id FROM categories WHERE slug = 'professional-services' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (!cat) return;

    await queryInterface.bulkInsert('templates', [
      {
        category_id: cat.id,
        name: 'Kantor Notaris Larasati Wibowo',
        slug: 'kantor-notaris-larasati-wibowo',
        short_description:
          'Editorial notary & PPAT website featuring deed service schedules, interactive document readiness checklist, workflow steps, notary credentials, and consultation booking.',
        full_description:
          'Crafted for Notary & PPAT legal practices. Presents deed types (PT/CV, AJB, Hibah & Waris, Kontrak, Fidusia, Legalisasi) with clear timelines and starting fees, an interactive per-deed document readiness checklist persisted locally, notary profile, client testimonials, legal FAQ, and an appointment booking form.',
        starting_price: 3500000,
        demo_route: '/demo/notaris',
        cover_image: '/assets/notaris/hero-signature.webp',
        tech_stack: JSON.stringify(['React', 'Tailwind CSS', 'Checklist Tracker', 'Responsive UI']),
        pages_included: JSON.stringify([
          'Notary Hero & Credentials',
          'Deed Service Catalog',
          'Document Readiness Checklist',
          'Notary Profile & Testimonials',
          'Appointment Booking CTA',
        ]),
        responsive_support: true,
        popularity_score: 100,
        is_featured: true,
        is_published: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    const [created] = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'kantor-notaris-larasati-wibowo' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    if (created) {
      await queryInterface.bulkInsert('template_features', [
        {
          template_id: created.id,
          feature_text: '6 notarial & PPAT deed categories with duration & starting fees',
          sort_order: 0,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Interactive document readiness checklist with local progress saving',
          sort_order: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Notary credentials, client testimonials, legal articles & FAQ',
          sort_order: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Consultation date & time slot appointment request form',
          sort_order: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('templates', { slug: 'kantor-notaris-larasati-wibowo' }, {});
  },
};
