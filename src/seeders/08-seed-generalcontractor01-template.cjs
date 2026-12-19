'use strict';

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'pt-karya-nusa-konstruksi' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );
    if (existing.length > 0) return;

    const [cat] = await queryInterface.sequelize.query(
      "SELECT id FROM categories WHERE slug = 'construction-contractor' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (!cat) return;

    await queryInterface.bulkInsert('templates', [
      {
        category_id: cat.id,
        name: 'PT Karya Nusa Konstruksi',
        slug: 'pt-karya-nusa-konstruksi',
        short_description:
          'General contractor & interior company profile featuring service scope cards, project portfolio gallery, client testimonials, legal/certification highlights, and tender quotation flow.',
        full_description:
          'Engineered for general contractors, civil builders, and interior renovation firms. Includes clear service cards (Konstruksi, Renovasi, Interior, MEP), portfolio gallery with lightbox, client testimonials, industry FAQ, and written quotation CTA.',
        starting_price: 3500000,
        demo_route: '/demo/generalcontractor01',
        cover_image: '/assets/generalcontractor01/hero-construction.webp',
        tech_stack: JSON.stringify(['React', 'Tailwind CSS', 'Portfolio Lightbox', 'Responsive UI']),
        pages_included: JSON.stringify([
          'Contractor Hero',
          'Reliability Pillars',
          'Filterable Services',
          'Project Portfolio Gallery',
          'Testimonials, Articles & FAQ',
        ]),
        responsive_support: true,
        popularity_score: 99,
        is_featured: true,
        is_published: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    const [created] = await queryInterface.sequelize.query(
      'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
      {
        replacements: { slug: 'pt-karya-nusa-konstruksi' },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    if (created) {
      await queryInterface.bulkInsert('template_features', [
        {
          template_id: created.id,
          feature_text: 'Filterable construction, renovation, interior & MEP services',
          sort_order: 0,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: '6-tile project portfolio gallery with lightbox modal',
          sort_order: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Client testimonials, articles & tender FAQ accordion',
          sort_order: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          template_id: created.id,
          feature_text: 'Mobile-responsive layout with written quotation CTA',
          sort_order: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('templates', { slug: 'pt-karya-nusa-konstruksi' }, {});
  },
};
