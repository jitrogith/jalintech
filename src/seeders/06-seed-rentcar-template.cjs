'use strict';

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'sembada-rent-jogja' },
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
        name: 'Sembada Rent Jogja',
        slug: 'sembada-rent-jogja',
        short_description:
          'Car rental & tour fleet showcase with service-package filtering (Halfday, Fullday, Pick n Drop, Lepas Kunci), driver highlights, testimonial slider, and operating hours.',
        full_description:
          'Built for regional car rental agencies and tour operators. Features service-type fleet filtering, seat capacity and starting rate cards, trust statistics, interactive testimonial slider, FAQ accordion, business hours schedule, and WhatsApp booking flow.',
        starting_price: 3000000,
        demo_route: '/demo/rentcar',
        cover_image: '/assets/rentcar/hero-borobudur.webp',
        tech_stack: JSON.stringify(['React', 'Tailwind CSS', 'Fleet Filtering', 'Responsive UI']),
        pages_included: JSON.stringify([
          'Destination Hero',
          'Filterable Fleet Catalog',
          'Company Metrics',
          'Testimonial Carousel',
          'FAQ, Articles & Hours',
        ]),
        responsive_support: true,
        popularity_score: 97,
        is_featured: true,
        is_published: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    const [created] = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'sembada-rent-jogja' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    if (created) {
      await queryInterface.bulkInsert('template_features', [
        {
          template_id: created.id,
          feature_text: 'Service-type fleet filter (Halfday, Fullday, Lepas Kunci)',
          sort_order: 0,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Interactive customer review carousel',
          sort_order: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'FAQ accordion, travel articles & business hours table',
          sort_order: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Mobile-responsive layout with WhatsApp reservation flow',
          sort_order: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('templates', { slug: 'sembada-rent-jogja' }, {});
  },
};
