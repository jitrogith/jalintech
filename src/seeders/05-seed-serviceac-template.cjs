'use strict';

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'dingin-jaya-service' },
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
        name: 'Dingin Jaya Service',
        slug: 'dingin-jaya-service',
        short_description:
          'On-call AC & home technical service template featuring transparent pricing cards, work gallery, 30-day warranty highlights, and instant WhatsApp booking.',
        full_description:
          'Built for AC maintenance providers, home repair technicians, and commercial HVAC contractors. Includes transparent service pricing cards, technician guarantee pillars, completed work gallery, FAQ accordion, and WhatsApp dispatch CTAs.',
        starting_price: 2500000,
        demo_route: '/demo/service',
        cover_image: '/assets/serviceac/hero-service.webp',
        tech_stack: JSON.stringify(['React', 'Tailwind CSS', 'Responsive UI', 'WhatsApp Booking']),
        pages_included: JSON.stringify([
          'Technician Hero',
          'Why Choose Us',
          'Services & Pricing Grid',
          'Work Gallery & FAQ',
          'Articles & Dispatch CTA',
        ]),
        responsive_support: true,
        popularity_score: 96,
        is_featured: true,
        is_published: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    const [created] = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'dingin-jaya-service' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    if (created) {
      await queryInterface.bulkInsert('template_features', [
        {
          template_id: created.id,
          feature_text: 'Filterable AC service & transparent pricing cards',
          sort_order: 0,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Work gallery with interactive lightbox modal',
          sort_order: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'FAQ accordion, service guides & ID/EN switch',
          sort_order: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Mobile-responsive layout with technician dispatch CTA',
          sort_order: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('templates', { slug: 'dingin-jaya-service' }, {});
  },
};
