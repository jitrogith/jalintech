const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const FloristSetting = sequelize.define(
    'FloristSetting',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      site_slug: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'ecomflorist1' },
      store_name: DataTypes.STRING(140),
      store_tagline: DataTypes.STRING(120),
      store_logo: DataTypes.STRING(300),
      store_address: DataTypes.STRING(350),
      store_phone: DataTypes.STRING(40),
      whatsapp_number: DataTypes.STRING(40),
      store_email: DataTypes.STRING(160),
      store_hours: DataTypes.STRING(160),
      currency_symbol: DataTypes.STRING(16),
      announcement_text: DataTypes.STRING(240),
      announcement_text_en: DataTypes.STRING(240),
      show_announcement: DataTypes.BOOLEAN,
      theme_primary: DataTypes.STRING(20),
      theme_accent: DataTypes.STRING(20),
      theme_accent_deep: DataTypes.STRING(20),
      theme_bg: DataTypes.STRING(20),
      theme_hero_accent: DataTypes.STRING(20),
      trust_items_json: DataTypes.TEXT,
      hero_badge: DataTypes.STRING(120),
      hero_image: DataTypes.STRING(300),
      hero_badge_id: DataTypes.STRING(120),
      show_hero_badge: DataTypes.BOOLEAN,
      hero_title: DataTypes.STRING(160),
      hero_title_id: DataTypes.STRING(160),
      hero_title_accent: DataTypes.STRING(160),
      hero_title_accent_id: DataTypes.STRING(160),
      show_hero_title: DataTypes.BOOLEAN,
      hero_subtitle: DataTypes.TEXT,
      hero_subtitle_id: DataTypes.TEXT,
      show_hero_subtitle: DataTypes.BOOLEAN,
      about_image: DataTypes.STRING(300),
      about_kicker: DataTypes.STRING(120),
      about_kicker_id: DataTypes.STRING(120),
      about_title: DataTypes.STRING(180),
      about_title_id: DataTypes.STRING(180),
      about_body: DataTypes.TEXT,
      about_body_id: DataTypes.TEXT,
      qris_image: DataTypes.STRING(300),
      qris_account_name: DataTypes.STRING(160),
      payment_instructions: DataTypes.TEXT,
      delivery_fee: DataTypes.INTEGER,
      free_delivery_min: DataTypes.INTEGER,
      min_lead_days: DataTypes.INTEGER,
      max_advance_days: DataTypes.INTEGER,
      instagram_url: DataTypes.STRING(255),
      tiktok_url: DataTypes.STRING(255),
      facebook_url: DataTypes.STRING(255),
      show_social_media: DataTypes.BOOLEAN,
      social_links_json: DataTypes.TEXT,
      ga_measurement_id: DataTypes.STRING(80),
      gsc_verification: DataTypes.STRING(160),
      seo_description: DataTypes.TEXT,
      bank_accounts_json: DataTypes.TEXT,
      delivery_zones_json: DataTypes.TEXT,
      transparency_note_id: DataTypes.TEXT,
      transparency_note_en: DataTypes.TEXT,
      pickup_fee_note_id: DataTypes.STRING(240),
      pickup_fee_note_en: DataTypes.STRING(240),
      frame_config_json: DataTypes.TEXT,
    },
    { tableName: 'florist_settings', underscored: true, timestamps: true }
  );

  const FloristCategory = sequelize.define(
    'FloristCategory',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      site_slug: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'ecomflorist' },
      name: DataTypes.STRING(100),
      name_id: DataTypes.STRING(120),
      slug: DataTypes.STRING(120),
      description: DataTypes.TEXT,
      description_id: DataTypes.TEXT,
      image_url: DataTypes.STRING(300),
      type: DataTypes.ENUM('category', 'occasion'),
      sort_order: DataTypes.INTEGER,
      is_active: DataTypes.BOOLEAN,
    },
    { tableName: 'florist_categories', underscored: true, timestamps: true }
  );

  const FloristProduct = sequelize.define(
    'FloristProduct',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      site_slug: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'ecomflorist' },
      category_id: DataTypes.INTEGER,
      occasion_id: DataTypes.INTEGER,
      name: DataTypes.STRING(160),
      name_id: DataTypes.STRING(180),
      slug: DataTypes.STRING(180),
      description: DataTypes.TEXT,
      description_id: DataTypes.TEXT,
      size_spec: DataTypes.STRING(80),
      material_type: DataTypes.STRING(100),
      lead_time_hours: DataTypes.INTEGER,
      price_includes_note: DataTypes.STRING(240),
      price: DataTypes.DECIMAL(12, 2),
      stock: DataTypes.INTEGER,
      images_json: DataTypes.JSON,
      is_available: DataTypes.BOOLEAN,
      is_featured: DataTypes.BOOLEAN,
      is_bestseller: DataTypes.BOOLEAN,
      rating: DataTypes.DECIMAL(2, 1),
      review_count: DataTypes.INTEGER,
      is_active: DataTypes.BOOLEAN,
    },
    { tableName: 'florist_products', underscored: true, timestamps: true }
  );

  const FloristCustomer = sequelize.define(
    'FloristCustomer',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: DataTypes.STRING(120),
      phone: DataTypes.STRING(30),
      device_token_hash: DataTypes.STRING(255),
      phone_verified_at: DataTypes.DATE,
      is_active: DataTypes.BOOLEAN,
    },
    { tableName: 'florist_customers', underscored: true, timestamps: true }
  );

  const FloristDeliverySlot = sequelize.define(
    'FloristDeliverySlot',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      site_slug: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'ecomflorist' },
      slot_label: DataTypes.STRING(80),
      start_time: DataTypes.STRING(10),
      end_time: DataTypes.STRING(10),
      max_capacity: DataTypes.INTEGER,
      is_active: DataTypes.BOOLEAN,
    },
    { tableName: 'florist_delivery_slots', underscored: true, timestamps: true }
  );

  const FloristBlockedDate = sequelize.define(
    'FloristBlockedDate',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      site_slug: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'ecomflorist' },
      blocked_date: DataTypes.DATEONLY,
      reason: DataTypes.STRING(160),
    },
    { tableName: 'florist_blocked_dates', underscored: true, timestamps: true, updatedAt: false }
  );

  const FloristOrder = sequelize.define(
    'FloristOrder',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      site_slug: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'ecomflorist' },
      order_number: DataTypes.STRING(40),
      customer_id: { type: DataTypes.INTEGER, allowNull: true },
      is_guest: { type: DataTypes.BOOLEAN, defaultValue: false },
      guest_name: DataTypes.STRING(120),
      guest_phone: DataTypes.STRING(30),
      payment_method: { type: DataTypes.STRING(40), defaultValue: 'QRIS' },
      delivery_zone_label: DataTypes.STRING(140),
      venue_name: DataTypes.STRING(180),
      board_title: DataTypes.STRING(120),
      board_recipient: DataTypes.STRING(180),
      board_sender: DataTypes.STRING(180),
      board_notes: DataTypes.TEXT,
      board_logo_path: DataTypes.STRING(255),
      pre_delivery_photo_path: DataTypes.STRING(255),
      delivery_slot_id: DataTypes.INTEGER,
      recipient_name: DataTypes.STRING(120),
      recipient_phone: DataTypes.STRING(30),
      delivery_address: DataTypes.TEXT,
      delivery_date: DataTypes.DATEONLY,
      delivery_time: DataTypes.STRING(80),
      gift_message: DataTypes.TEXT,
      special_instructions: DataTypes.TEXT,
      subtotal: DataTypes.DECIMAL(12, 2),
      delivery_fee: DataTypes.DECIMAL(12, 2),
      total_amount: DataTypes.DECIMAL(12, 2),
      payment_status: DataTypes.ENUM('UNPAID', 'WAITING_VERIFICATION', 'CONFIRMED', 'REJECTED'),
      order_status: DataTypes.ENUM(
        'WAITING FOR PAYMENT',
        'WAITING FOR PAYMENT VERIFICATION',
        'PAYMENT CONFIRMED',
        'PROCESSING',
        'ON DELIVERY',
        'COMPLETED',
        'PAYMENT REJECTED',
        'CANCELLED'
      ),
      owner_notes: DataTypes.TEXT,
      idempotency_key: DataTypes.STRING(80),
    },
    { tableName: 'florist_orders', underscored: true, timestamps: true }
  );

  const FloristOrderItem = sequelize.define(
    'FloristOrderItem',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: DataTypes.INTEGER,
      product_id: DataTypes.INTEGER,
      product_name: DataTypes.STRING(160),
      product_image: DataTypes.STRING(300),
      size_spec: DataTypes.STRING(80),
      board_title: DataTypes.STRING(120),
      board_recipient: DataTypes.STRING(180),
      board_sender: DataTypes.STRING(180),
      unit_price: DataTypes.DECIMAL(12, 2),
      quantity: DataTypes.INTEGER,
      line_total: DataTypes.DECIMAL(12, 2),
    },
    { tableName: 'florist_order_items', underscored: true, timestamps: true, updatedAt: false }
  );

  const FloristPayment = sequelize.define(
    'FloristPayment',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: DataTypes.INTEGER,
      payment_method: DataTypes.STRING(40),
      amount: DataTypes.DECIMAL(12, 2),
      proof_image: DataTypes.STRING(255),
      verification_status: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'),
      rejection_reason: DataTypes.TEXT,
      verified_by: DataTypes.INTEGER,
      verified_at: DataTypes.DATE,
    },
    { tableName: 'florist_payments', underscored: true, timestamps: true }
  );

  const FloristDeliveryProof = sequelize.define(
    'FloristDeliveryProof',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: DataTypes.INTEGER,
      photo_path: DataTypes.STRING(255),
      notes: DataTypes.TEXT,
      uploaded_at: DataTypes.DATE,
    },
    { tableName: 'florist_delivery_proofs', underscored: true, timestamps: false }
  );

  const FloristStatusHistory = sequelize.define(
    'FloristStatusHistory',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: DataTypes.INTEGER,
      status: DataTypes.STRING(60),
      notes: DataTypes.TEXT,
      actor_label: DataTypes.STRING(100),
    },
    { tableName: 'florist_status_history', underscored: true, timestamps: true, updatedAt: false }
  );

  const FloristTestimonial = sequelize.define(
    'FloristTestimonial',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      site_slug: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'ecomflorist1' },
      customer_name: DataTypes.STRING(100),
      occasion: DataTypes.STRING(80),
      occasion_en: DataTypes.STRING(80),
      quote: DataTypes.TEXT,
      quote_en: DataTypes.TEXT,
      rating: DataTypes.INTEGER,
      is_active: DataTypes.BOOLEAN,
    },
    { tableName: 'florist_testimonials', underscored: true, timestamps: true, updatedAt: false }
  );

  const FloristCustomMenu = sequelize.define(
    'FloristCustomMenu',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      site_slug: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'ecomflorist1' },
      slug: { type: DataTypes.STRING(100) },
      menu_label_id: DataTypes.STRING(80),
      menu_label_en: DataTypes.STRING(80),
      kicker_id: DataTypes.STRING(120),
      kicker_en: DataTypes.STRING(120),
      title_id: DataTypes.STRING(180),
      title_en: DataTypes.STRING(180),
      body_id: DataTypes.TEXT,
      body_en: DataTypes.TEXT,
      image_url: DataTypes.STRING(300),
      show_cta: DataTypes.BOOLEAN,
      cta_label_id: DataTypes.STRING(80),
      cta_label_en: DataTypes.STRING(80),
      cta_target: DataTypes.STRING(120),
      sort_order: DataTypes.INTEGER,
      is_system: DataTypes.BOOLEAN,
      is_active: DataTypes.BOOLEAN,
    },
    { tableName: 'florist_custom_menus', underscored: true, timestamps: true }
  );

  // Associations
  FloristProduct.belongsTo(FloristCategory, { foreignKey: 'category_id', as: 'category' });
  FloristProduct.belongsTo(FloristCategory, { foreignKey: 'occasion_id', as: 'occasion' });

  FloristOrder.belongsTo(FloristCustomer, { foreignKey: 'customer_id', as: 'customer' });
  FloristCustomer.hasMany(FloristOrder, { foreignKey: 'customer_id', as: 'orders' });

  FloristOrder.hasMany(FloristOrderItem, { foreignKey: 'order_id', as: 'items', onDelete: 'CASCADE' });
  FloristOrderItem.belongsTo(FloristOrder, { foreignKey: 'order_id', as: 'order' });

  FloristOrder.hasMany(FloristPayment, { foreignKey: 'order_id', as: 'payments', onDelete: 'CASCADE' });
  FloristPayment.belongsTo(FloristOrder, { foreignKey: 'order_id', as: 'order' });

  FloristOrder.hasMany(FloristDeliveryProof, { foreignKey: 'order_id', as: 'delivery_proofs', onDelete: 'CASCADE' });
  FloristDeliveryProof.belongsTo(FloristOrder, { foreignKey: 'order_id', as: 'order' });

  FloristOrder.hasMany(FloristStatusHistory, { foreignKey: 'order_id', as: 'history', onDelete: 'CASCADE' });
  FloristStatusHistory.belongsTo(FloristOrder, { foreignKey: 'order_id', as: 'order' });

  return {
    FloristSetting,
    FloristCategory,
    FloristProduct,
    FloristCustomer,
    FloristDeliverySlot,
    FloristBlockedDate,
    FloristOrder,
    FloristOrderItem,
    FloristPayment,
    FloristDeliveryProof,
    FloristStatusHistory,
    FloristTestimonial,
    FloristCustomMenu,
  };
};
