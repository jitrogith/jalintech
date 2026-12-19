'use strict';

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'dapur-roti-senja' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );
    if (existing.length > 0) return;

    const [cat] = await queryInterface.sequelize.query(
      "SELECT id FROM categories WHERE slug = 'restaurant-cafe' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (!cat) return;

    await queryInterface.bulkInsert('templates', [
      {
        category_id: cat.id,
        name: 'Dapur Roti Senja',
        slug: 'dapur-roti-senja',
        short_description:
          'Warm home bakery and culinary website with daily fresh menu cards, kitchen gallery, customer testimonials, FAQ, and WhatsApp order flow.',
        full_description:
          'Tailored for bakeries, cake shops, and home culinary brands. Features warm editorial typography, filterable product cards, kitchen gallery lightbox, expandable FAQ accordion, and WhatsApp order CTAs.',
        starting_price: 2500000,
        demo_route: '/demo/roti',
        cover_image: '/assets/roti/hero-bakery.webp',
        tech_stack: JSON.stringify(['React', 'Tailwind CSS', 'Playfair Typography', 'Responsive UI']),
        pages_included: JSON.stringify([
          'Bakery Hero',
          'Menu Catalog',
          'Kitchen Gallery',
          'Testimonials & FAQ',
          'Articles & WhatsApp CTA',
        ]),
        responsive_support: true,
        popularity_score: 95,
        is_featured: true,
        is_published: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    const [created] = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'dapur-roti-senja' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    if (created) {
      await queryInterface.bulkInsert('template_features', [
        {
          template_id: created.id,
          feature_text: 'Filterable bakery & snack box menu cards',
          sort_order: 0,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: '8-tile kitchen gallery with interactive lightbox',
          sort_order: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'FAQ accordion, articles modal & ID/EN switch',
          sort_order: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Mobile-responsive layout with WhatsApp order flow',
          sort_order: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('templates', { slug: 'dapur-roti-senja' }, {});
  },
};
