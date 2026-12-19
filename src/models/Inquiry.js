const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'Inquiry',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      template_id: { type: DataTypes.INTEGER, allowNull: true },
      service_id: { type: DataTypes.INTEGER, allowNull: true },
      inquiry_type: {
        type: DataTypes.ENUM('template', 'consultation', 'contact'),
        allowNull: false,
        defaultValue: 'template',
      },
      customer_name: { type: DataTypes.STRING(140), allowNull: false },
      company_name: { type: DataTypes.STRING(160), allowNull: true },
      whatsapp_number: { type: DataTypes.STRING(40), allowNull: false },
      email: { type: DataTypes.STRING(160), allowNull: false },
      selected_template_name: { type: DataTypes.STRING(160), allowNull: true },
      project_requirements: { type: DataTypes.TEXT, allowNull: false },
      additional_notes: { type: DataTypes.TEXT, allowNull: true },
      status: {
        type: DataTypes.ENUM('New', 'Contacted', 'In Discussion', 'Quoted', 'Won', 'Lost'),
        allowNull: false,
        defaultValue: 'New',
      },
    },
    { tableName: 'inquiries' }
  );
};
