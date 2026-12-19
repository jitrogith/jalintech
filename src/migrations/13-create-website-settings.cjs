'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('website_settings', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      company_name: { type: Sequelize.STRING(160), allowNull: false, defaultValue: 'JalinTech' },
      tagline: {
        type: Sequelize.STRING(255),
        allowNull: false,
        defaultValue: 'Transforming Ideas Into Digital Experiences.',
      },
      logo_url: { type: Sequelize.STRING(300), allowNull: true },
      whatsapp_number: { type: Sequelize.STRING(40), allowNull: true },
      email: { type: Sequelize.STRING(160), allowNull: true },
      phone: { type: Sequelize.STRING(60), allowNull: true },
      address: { type: Sequelize.STRING(300), allowNull: true },
      business_hours: { type: Sequelize.STRING(160), allowNull: true },
      google_maps_embed_url: { type: Sequelize.TEXT, allowNull: true },
      social_links: { type: Sequelize.JSON, allowNull: true },
      seo_title: { type: Sequelize.STRING(200), allowNull: true },
      seo_description: { type: Sequelize.STRING(400), allowNull: true },
      seo_keywords: { type: Sequelize.STRING(400), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('website_settings');
  },
};
