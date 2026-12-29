'use strict';

const PREVIEW_COVERS = [
  'serviceac1',
  'serviceac2',
  'serviceac3',
  'serviceac',
  'carshowroom3',
  'carshowroom2',
  'carshowroom1',
  'autoprime-car-showroom',
  'kantor-notaris-larasati-wibowo',
  'pt-karya-nusa-konstruksi',
  'rs-sehat-sentosa',
  'sembada-rent-jogja',
  'dingin-jaya-service',
  'dapur-roti-senja',
  'veloce-motorworks-dealer',
  'mono-co-storefront',
  'santai-bistro-roastery',
  'terraverde-realty-portal',
  'prima-care-clinic',
  'nusa-infrastructure-corporate',
  'the-arundel-resort',
  'akademi-digital-courses',
  'aditya-partners-advisory',
  'garuda-konstruksi-mandiri',
];

module.exports = {
  async up(queryInterface) {
    for (const slug of PREVIEW_COVERS) {
      await queryInterface.sequelize.query(
        'UPDATE templates SET cover_image = :cover WHERE slug = :slug',
        {
          replacements: {
            cover: `/assets/previews/${slug}.jpg`,
            slug,
          },
        }
      );
    }
  },

  async down() {
    // Previous single-photo covers kept in assets/
  },
};
