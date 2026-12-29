const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'ServiceAcTestimonial',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      customer_name: { type: DataTypes.STRING(140), allowNull: false },
      customer_role: { type: DataTypes.STRING(140), allowNull: true },
      service_name: { type: DataTypes.STRING(140), allowNull: true },
      rating: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
      quote: { type: DataTypes.TEXT, allowNull: false },
      source: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'Google Review' },
      is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'serviceac_testimonials' }
  );
};
