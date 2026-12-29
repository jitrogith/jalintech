'use strict';

module.exports = {
  async up(queryInterface) {
    // 1. Update templates titles & descriptions
    await queryInterface.sequelize.query(
      `UPDATE templates
       SET name = 'carshowroom4'
       WHERE slug = 'autoprime-car-showroom'`
    );

    await queryInterface.sequelize.query(
      `UPDATE templates
       SET name = 'carshowroom1',
           short_description = REPLACE(short_description, ' (Mode Casual)', ''),
           full_description = REPLACE(full_description, ' (Mode Casual)', ''),
           pages_included = REPLACE(pages_included, ' Mode Casual', '')
       WHERE slug = 'carshowroom1'`
    );

    await queryInterface.sequelize.query(
      `UPDATE templates
       SET name = 'carshowroom2',
           short_description = REPLACE(short_description, ' (Mode Modern)', ''),
           full_description = REPLACE(full_description, ' (Mode Modern)', '')
       WHERE slug = 'carshowroom2'`
    );

    await queryInterface.sequelize.query(
      `UPDATE templates
       SET name = 'carshowroom3',
           short_description = REPLACE(short_description, ' (Mode Umum)', ''),
           full_description = REPLACE(full_description, ' (Mode Umum)', '')
       WHERE slug = 'carshowroom3'`
    );

    // 2. Update client_websites company_name & custom_config.header_jargon
    await queryInterface.sequelize.query(
      `UPDATE client_websites
       SET company_name = 'carshowroom4'
       WHERE subdomain = 'carshowroom'`
    );

    const [sites] = await queryInterface.sequelize.query(
      `SELECT id, subdomain, custom_config
       FROM client_websites
       WHERE subdomain IN ('carshowroom1', 'carshowroom2', 'carshowroom3')`
    );

    for (const site of sites) {
      let cfg = site.custom_config;
      if (typeof cfg === 'string') {
        try {
          cfg = JSON.parse(cfg);
        } catch {
          cfg = {};
        }
      }
      if (cfg && typeof cfg.header_jargon === 'string') {
        const cleaned = cfg.header_jargon
          .replace(/^Mode Casual\s*•\s*/i, '')
          .replace(/^Mode Modern\s*•\s*/i, '')
          .replace(/^Mode Umum\s*•\s*/i, '');
        if (cleaned !== cfg.header_jargon) {
          cfg.header_jargon = cleaned;
          await queryInterface.sequelize.query(
            `UPDATE client_websites SET custom_config = ? WHERE id = ?`,
            { replacements: [JSON.stringify(cfg), site.id] }
          );
        }
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      `UPDATE templates SET name = 'AutoPrime Car Showroom' WHERE slug = 'autoprime-car-showroom'`
    );
    await queryInterface.sequelize.query(
      `UPDATE templates SET name = 'carshowroom1 (Mode Casual)' WHERE slug = 'carshowroom1'`
    );
    await queryInterface.sequelize.query(
      `UPDATE templates SET name = 'carshowroom2 (Mode Modern)' WHERE slug = 'carshowroom2'`
    );
    await queryInterface.sequelize.query(
      `UPDATE templates SET name = 'carshowroom3 (Mode Umum)' WHERE slug = 'carshowroom3'`
    );
    await queryInterface.sequelize.query(
      `UPDATE client_websites SET company_name = 'AutoPrime Car Showroom' WHERE subdomain = 'carshowroom'`
    );
  },
};
