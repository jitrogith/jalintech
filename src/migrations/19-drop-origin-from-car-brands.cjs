'use strict';

module.exports = {
  async up(queryInterface) {
    const tableInfo = await queryInterface.describeTable('car_brands');
    if (tableInfo.origin) {
      await queryInterface.removeColumn('car_brands', 'origin');
    }

    await queryInterface.sequelize.query(
      "UPDATE car_listings SET badge = 'Unit Pilihan' WHERE badge = 'Eropa Favorit'"
    );
    await queryInterface.sequelize.query(
      "UPDATE car_listings SET badge = 'SUV 7-Seater' WHERE badge = 'SUV Eropa 7-Seater'"
    );

    await queryInterface.sequelize.query(
      `UPDATE template_features
       SET feature_text = 'Filter merek & model mobil pilihan (Toyota, Suzuki, Mitsubishi, BMW, dll.)'
       WHERE feature_text LIKE '%Jepang%' OR feature_text LIKE '%Eropa%'`
    );
  },

  async down(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('car_brands');
    if (!tableInfo.origin) {
      await queryInterface.addColumn('car_brands', 'origin', {
        type: Sequelize.STRING(40),
        allowNull: false,
        defaultValue: 'Umum',
      });
    }
  },
};
