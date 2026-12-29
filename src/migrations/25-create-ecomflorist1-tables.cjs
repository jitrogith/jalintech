'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. florist_settings
    await queryInterface.createTable('florist_settings', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      store_name: { type: Sequelize.STRING(140), allowNull: false, defaultValue: 'Bloom & Co.' },
      store_tagline: { type: Sequelize.STRING(120), allowNull: false, defaultValue: 'FLOWERS & GIFTS' },
      store_logo: { type: Sequelize.STRING(300), allowNull: true },
      store_address: { type: Sequelize.STRING(350), allowNull: true },
      store_phone: { type: Sequelize.STRING(40), allowNull: true },
      whatsapp_number: { type: Sequelize.STRING(40), allowNull: false, defaultValue: '6281234567890' },
      store_email: { type: Sequelize.STRING(160), allowNull: true },
      store_hours: { type: Sequelize.STRING(160), allowNull: true },
      currency_symbol: { type: Sequelize.STRING(16), allowNull: false, defaultValue: 'Rp' },
      announcement_text: { type: Sequelize.STRING(240), allowNull: true },
      hero_badge: { type: Sequelize.STRING(120), allowNull: true },
      hero_title: { type: Sequelize.STRING(160), allowNull: true },
      hero_title_accent: { type: Sequelize.STRING(160), allowNull: true },
      hero_subtitle: { type: Sequelize.TEXT, allowNull: true },
      qris_image: { type: Sequelize.STRING(300), allowNull: true },
      qris_account_name: { type: Sequelize.STRING(160), allowNull: true },
      payment_instructions: { type: Sequelize.TEXT, allowNull: true },
      delivery_fee: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 25000 },
      free_delivery_min: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 500000 },
      min_lead_days: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      max_advance_days: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 60 },
      instagram_url: { type: Sequelize.STRING(255), allowNull: true },
      tiktok_url: { type: Sequelize.STRING(255), allowNull: true },
      facebook_url: { type: Sequelize.STRING(255), allowNull: true },
      ga_measurement_id: { type: Sequelize.STRING(80), allowNull: true },
      gsc_verification: { type: Sequelize.STRING(160), allowNull: true },
      seo_description: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 2. florist_categories
    await queryInterface.createTable('florist_categories', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(100), allowNull: false },
      slug: { type: Sequelize.STRING(120), allowNull: false, unique: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      image_url: { type: Sequelize.STRING(300), allowNull: true },
      type: { type: Sequelize.ENUM('category', 'occasion'), allowNull: false, defaultValue: 'category' },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 3. florist_products
    await queryInterface.createTable('florist_products', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      category_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'florist_categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      occasion_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'florist_categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      name: { type: Sequelize.STRING(160), allowNull: false },
      slug: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      price: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      stock: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 10 },
      images_json: { type: Sequelize.JSON, allowNull: true },
      is_available: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_bestseller: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      rating: { type: Sequelize.DECIMAL(2, 1), allowNull: false, defaultValue: 5.0 },
      review_count: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 4. florist_customers
    await queryInterface.createTable('florist_customers', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      phone: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      device_token_hash: { type: Sequelize.STRING(255), allowNull: true },
      phone_verified_at: { type: Sequelize.DATE, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 5. florist_delivery_slots
    await queryInterface.createTable('florist_delivery_slots', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      slot_label: { type: Sequelize.STRING(80), allowNull: false },
      start_time: { type: Sequelize.STRING(10), allowNull: false },
      end_time: { type: Sequelize.STRING(10), allowNull: false },
      max_capacity: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 5 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 6. florist_blocked_dates
    await queryInterface.createTable('florist_blocked_dates', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      blocked_date: { type: Sequelize.DATEONLY, allowNull: false, unique: true },
      reason: { type: Sequelize.STRING(160), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 7. florist_orders
    await queryInterface.createTable('florist_orders', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      order_number: { type: Sequelize.STRING(40), allowNull: false, unique: true },
      customer_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'florist_customers', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      delivery_slot_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'florist_delivery_slots', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      recipient_name: { type: Sequelize.STRING(120), allowNull: false },
      recipient_phone: { type: Sequelize.STRING(30), allowNull: false },
      delivery_address: { type: Sequelize.TEXT, allowNull: false },
      delivery_date: { type: Sequelize.DATEONLY, allowNull: false },
      delivery_time: { type: Sequelize.STRING(80), allowNull: false },
      gift_message: { type: Sequelize.TEXT, allowNull: true },
      special_instructions: { type: Sequelize.TEXT, allowNull: true },
      subtotal: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      delivery_fee: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      total_amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      payment_status: {
        type: Sequelize.ENUM('UNPAID', 'WAITING_VERIFICATION', 'CONFIRMED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'UNPAID',
      },
      order_status: {
        type: Sequelize.ENUM(
          'WAITING FOR PAYMENT',
          'WAITING FOR PAYMENT VERIFICATION',
          'PAYMENT CONFIRMED',
          'PROCESSING',
          'ON DELIVERY',
          'COMPLETED',
          'PAYMENT REJECTED',
          'CANCELLED'
        ),
        allowNull: false,
        defaultValue: 'WAITING FOR PAYMENT',
      },
      owner_notes: { type: Sequelize.TEXT, allowNull: true },
      idempotency_key: { type: Sequelize.STRING(80), allowNull: true, unique: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('florist_orders', ['delivery_date']);
    await queryInterface.addIndex('florist_orders', ['payment_status']);
    await queryInterface.addIndex('florist_orders', ['order_status']);

    // 8. florist_order_items
    await queryInterface.createTable('florist_order_items', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'florist_orders', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      product_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'florist_products', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      product_name: { type: Sequelize.STRING(160), allowNull: false },
      product_image: { type: Sequelize.STRING(300), allowNull: true },
      unit_price: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      quantity: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      line_total: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 9. florist_payments
    await queryInterface.createTable('florist_payments', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'florist_orders', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      payment_method: { type: Sequelize.STRING(40), allowNull: false, defaultValue: 'QRIS' },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      proof_image: { type: Sequelize.STRING(255), allowNull: true },
      verification_status: {
        type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      rejection_reason: { type: Sequelize.TEXT, allowNull: true },
      verified_by: { type: Sequelize.INTEGER, allowNull: true },
      verified_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 10. florist_delivery_proofs
    await queryInterface.createTable('florist_delivery_proofs', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'florist_orders', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      photo_path: { type: Sequelize.STRING(255), allowNull: false },
      notes: { type: Sequelize.TEXT, allowNull: true },
      uploaded_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 11. florist_status_history
    await queryInterface.createTable('florist_status_history', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'florist_orders', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      status: { type: Sequelize.STRING(60), allowNull: false },
      notes: { type: Sequelize.TEXT, allowNull: true },
      actor_label: { type: Sequelize.STRING(100), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 12. florist_testimonials
    await queryInterface.createTable('florist_testimonials', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      customer_name: { type: Sequelize.STRING(100), allowNull: false },
      occasion: { type: Sequelize.STRING(80), allowNull: true },
      quote: { type: Sequelize.TEXT, allowNull: false },
      rating: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 5 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
  },

  async down(queryInterface) {
    for (const t of [
      'florist_testimonials',
      'florist_status_history',
      'florist_delivery_proofs',
      'florist_payments',
      'florist_order_items',
      'florist_orders',
      'florist_blocked_dates',
      'florist_delivery_slots',
      'florist_customers',
      'florist_products',
      'florist_categories',
      'florist_settings',
    ]) {
      await queryInterface.dropTable(t);
    }
  },
};
