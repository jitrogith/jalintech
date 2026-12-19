const { DataTypes } = require('sequelize');
const { jsonColumn } = require('../utils/jsonColumn');

module.exports = (sequelize) => {
  return sequelize.define(
    'WebsiteSetting',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      company_name: { type: DataTypes.STRING(160), allowNull: false, defaultValue: 'JalinTech' },
      tagline: {
        type: DataTypes.STRING(255),
        allowNull: false,
        defaultValue: 'Transforming Ideas Into Digital Experiences.',
      },
      logo_url: { type: DataTypes.STRING(300), allowNull: true },
      whatsapp_number: { type: DataTypes.STRING(40), allowNull: true },
      email: { type: DataTypes.STRING(160), allowNull: true },
      phone: { type: DataTypes.STRING(60), allowNull: true },
      address: { type: DataTypes.STRING(300), allowNull: true },
      business_hours: { type: DataTypes.STRING(160), allowNull: true },
      google_maps_embed_url: { type: DataTypes.TEXT, allowNull: true },
      social_links: jsonColumn(DataTypes, 'social_links', {}),
      seo_title: { type: DataTypes.STRING(200), allowNull: true },
      seo_description: { type: DataTypes.STRING(400), allowNull: true },
      seo_keywords: { type: DataTypes.STRING(400), allowNull: true },
    },
    { tableName: 'website_settings' }
  );
};
