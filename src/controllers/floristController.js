const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const env = require('../config/env');
const { COOKIE_NAME } = require('../utils/jwt');
const {
  sequelize,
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
} = require('../models');

const CUST_COOKIE = 'flr_cust_token';
const DEVICE_COOKIE = 'flr_device_token';
const GUEST_ORDERS_COOKIE = 'flr_guest_orders';
const PRIVATE_PAYMENT_DIR = path.resolve(__dirname, '../../private_uploads/florist/payments');
const PRIVATE_DELIVERY_DIR = path.resolve(__dirname, '../../private_uploads/florist/deliveries');
const PRIVATE_LOGO_DIR = path.resolve(__dirname, '../../private_uploads/florist/logos');
const PRIVATE_PRE_DELIVERY_DIR = path.resolve(__dirname, '../../private_uploads/florist/pre_deliveries');
fs.mkdirSync(PRIVATE_PAYMENT_DIR, { recursive: true });
fs.mkdirSync(PRIVATE_DELIVERY_DIR, { recursive: true });
fs.mkdirSync(PRIVATE_LOGO_DIR, { recursive: true });
fs.mkdirSync(PRIVATE_PRE_DELIVERY_DIR, { recursive: true });

function normalizePhone(phone = '') {
  const digits = String(phone).replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('8')) return '62' + digits;
  return digits;
}

function slugify(text = '') {
  return (
    String(text)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `item-${Date.now()}`
  );
}

function getCustomerFromReq(req) {
  const token = req.cookies?.[CUST_COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload?.role !== 'florist_customer') return null;
    return payload;
  } catch {
    return null;
  }
}

function setCustomerCookies(res, customer, deviceToken) {
  const token = jwt.sign(
    { id: customer.id, name: customer.name, phone: customer.phone, role: 'florist_customer' },
    env.jwtSecret,
    { expiresIn: '30d' }
  );
  res.cookie(CUST_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  if (deviceToken) {
    res.cookie(DEVICE_COOKIE, deviceToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProd,
      maxAge: 90 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }
}

function checkIsAdmin(req) {
  const authHeader = req.headers.authorization;
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const token = req.cookies?.[COOKIE_NAME] || req.cookies?.token || req.cookies?.jt_token || bearer;
  if (!token) return false;
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    return ['super_admin', 'admin', 'editor'].includes(payload?.role);
  } catch {
    return false;
  }
}

function parseImages(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function serializeProduct(p) {
  const raw = p.toJSON ? p.toJSON() : p;
  const imgs = parseImages(raw.images_json);
  return {
    ...raw,
    price: Number(raw.price),
    rating: Number(raw.rating),
    images: imgs,
    primary_image: imgs[0] || '/assets/ecomflorist1/prod-blush-roses.jpg',
    category_name: raw.category?.name || null,
    category_name_id: raw.category?.name_id || raw.category?.name || null,
    category_slug: raw.category?.slug || null,
    occasion_name: raw.occasion?.name || null,
    occasion_name_id: raw.occasion?.name_id || raw.occasion?.name || null,
    occasion_slug: raw.occasion?.slug || null,
    name_id: raw.name_id || raw.name,
    description_id: raw.description_id || raw.description,
  };
}

function getGuestOrderNumbers(req) {
  const token = req.cookies?.[GUEST_ORDERS_COOKIE];
  if (!token) return [];
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload?.role !== 'florist_guest' || !Array.isArray(payload.orderNumbers)) return [];
    return payload.orderNumbers.map((x) => String(x).toUpperCase());
  } catch {
    return [];
  }
}

function addGuestOrderCookie(req, res, orderNumber) {
  const upper = String(orderNumber || '').toUpperCase();
  if (!upper) return;
  const existing = getGuestOrderNumbers(req).filter((n) => n !== upper);
  const next = [upper, ...existing].slice(0, 25);
  const token = jwt.sign({ role: 'florist_guest', orderNumbers: next }, env.jwtSecret, { expiresIn: '60d' });
  res.cookie(GUEST_ORDERS_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: 60 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function computeTrackingToken(orderNumber = '') {
  const upper = String(orderNumber || '').trim().toUpperCase();
  if (!upper) return '';
  return crypto
    .createHmac('sha256', env.jwtSecret)
    .update(`flr-track:${upper}`)
    .digest('hex')
    .slice(0, 16);
}

function verifyTrackingToken(orderNumber, token) {
  const expected = computeTrackingToken(orderNumber);
  const provided = String(token || '').trim().toLowerCase();
  if (!expected || !provided || expected.length !== provided.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(provided, 'utf8'));
  } catch {
    return false;
  }
}

function attachTrackingToken(orderOrList) {
  const addOne = (item) => {
    if (!item) return item;
    const plain = typeof item.toJSON === 'function' ? item.toJSON() : { ...item };
    plain.tracking_token = computeTrackingToken(plain.order_number);
    return plain;
  };
  return Array.isArray(orderOrList) ? orderOrList.map(addOne) : addOne(orderOrList);
}

function canAccessOrder(req, order) {
  if (!order) return false;
  if (checkIsAdmin(req)) return true;
  const cust = getCustomerFromReq(req);
  if (cust && order.customer_id && Number(cust.id) === Number(order.customer_id)) return true;
  const tokenParam = req.query?.t || req.body?.t || '';
  if (verifyTrackingToken(order.order_number, tokenParam)) return true;
  const guestOrders = getGuestOrderNumbers(req);
  return guestOrders.includes(String(order.order_number || '').toUpperCase());
}

function parseJsonArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const p = JSON.parse(val);
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  }
  return [];
}

function generateOrderNumber(siteSlug = 'ecomflorist') {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  const prefix = String(siteSlug).startsWith('bungapapan') ? 'BPN' : 'FLR';
  return `${prefix}-${ymd}-${rand}`;
}

const VALID_SITE_SLUGS = new Set([
  'ecomflorist1',
  'ecomflorist2',
  'ecomflorist3',
  'ecomflorist4',
  'ecomflorist5',
  'ecomflorist6',
  'ecomflorist7',
  'ecomflorist8',
  'ecomflorist9',
  'bungapapan1',
  'bungapapan2',
  'bungapapan3',
  'bungapapan4',
  'bungapapan5',
]);

function resolveSiteSlug(req) {
  const raw = String(req?.query?.site || req?.body?.site_slug || req?.body?.site || 'ecomflorist1')
    .trim()
    .toLowerCase();
  return VALID_SITE_SLUGS.has(raw) ? raw : 'ecomflorist1';
}

function resolveCatalogScope(req) {
  const siteSlug = resolveSiteSlug(req);
  return siteSlug.startsWith('bungapapan') ? 'bungapapan1' : 'ecomflorist';
}

async function getSettingsRow(siteSlug = 'ecomflorist1') {
  const slug = VALID_SITE_SLUGS.has(siteSlug) ? siteSlug : 'ecomflorist1';
  let row = await FloristSetting.findOne({ where: { site_slug: slug } });
  if (!row) {
    row = await FloristSetting.create({
      site_slug: slug,
      store_name: 'Bloom & Co.',
      store_tagline: 'FLOWERS & GIFTS',
      whatsapp_number: '6281234567890',
    });
  }
  return row;
}

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================

async function getPublicBundle(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const catalogScope = resolveCatalogScope(req);
    const [settings, categories, occasions, bestSellers, featured, testimonials, customMenus] = await Promise.all([
      getSettingsRow(siteSlug),
      FloristCategory.findAll({ where: { site_slug: catalogScope, type: 'category', is_active: true }, order: [['sort_order', 'ASC'], ['name', 'ASC']] }),
      FloristCategory.findAll({ where: { site_slug: catalogScope, type: 'occasion', is_active: true }, order: [['sort_order', 'ASC'], ['name', 'ASC']] }),
      FloristProduct.findAll({
        where: { site_slug: catalogScope, is_active: true, is_bestseller: true },
        include: [{ model: FloristCategory, as: 'category' }, { model: FloristCategory, as: 'occasion' }],
        order: [['id', 'ASC']],
        limit: 6,
      }),
      FloristProduct.findAll({
        where: { site_slug: catalogScope, is_active: true, is_featured: true },
        include: [{ model: FloristCategory, as: 'category' }, { model: FloristCategory, as: 'occasion' }],
        order: [['id', 'ASC']],
        limit: 8,
      }),
      FloristTestimonial.findAll({ where: { site_slug: siteSlug, is_active: true }, order: [['id', 'ASC']] }),
      FloristCustomMenu.findAll({ where: { site_slug: siteSlug, is_active: true }, order: [['sort_order', 'ASC'], ['id', 'ASC']] }),
    ]);

    res.json({
      success: true,
      data: {
        settings,
        categories,
        occasions,
        bestSellers: bestSellers.map(serializeProduct),
        featured: featured.map(serializeProduct),
        testimonials,
        customMenus,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function listProducts(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const { q, category, occasion, sort = 'featured' } = req.query;
    const where = { site_slug: catalogScope, is_active: true };
    if (q) {
      where[Op.or] = [
        { name: { [Op.like]: `%${String(q).trim()}%` } },
        { name_id: { [Op.like]: `%${String(q).trim()}%` } },
        { description: { [Op.like]: `%${String(q).trim()}%` } },
        { description_id: { [Op.like]: `%${String(q).trim()}%` } },
      ];
    }

    const catInclude = { model: FloristCategory, as: 'category' };
    if (category) catInclude.where = { slug: String(category) };
    const occInclude = { model: FloristCategory, as: 'occasion' };
    if (occasion) occInclude.where = { slug: String(occasion) };

    let order = [['is_bestseller', 'DESC'], ['is_featured', 'DESC'], ['id', 'ASC']];
    if (sort === 'price_asc') order = [['price', 'ASC']];
    if (sort === 'price_desc') order = [['price', 'DESC']];
    if (sort === 'newest') order = [['created_at', 'DESC']];

    const rows = await FloristProduct.findAll({
      where,
      include: [catInclude, occInclude],
      order,
    });

    res.json({ success: true, data: rows.map(serializeProduct) });
  } catch (err) {
    next(err);
  }
}

async function getProductBySlug(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const product = await FloristProduct.findOne({
      where: { site_slug: catalogScope, slug: req.params.slug, is_active: true },
      include: [{ model: FloristCategory, as: 'category' }, { model: FloristCategory, as: 'occasion' }],
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const related = await FloristProduct.findAll({
      where: { site_slug: catalogScope, is_active: true, category_id: product.category_id, id: { [Op.ne]: product.id } },
      include: [{ model: FloristCategory, as: 'category' }],
      limit: 4,
    });
    res.json({ success: true, data: { product: serializeProduct(product), related: related.map(serializeProduct) } });
  } catch (err) {
    next(err);
  }
}

async function getAvailableSlots(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const catalogScope = resolveCatalogScope(req);
    const date = String(req.query.date || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ success: false, message: 'Invalid date format (YYYY-MM-DD).' });
    }
    const settings = await getSettingsRow(siteSlug);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const minD = new Date(today.getTime() + (settings.min_lead_days || 0) * 86400000);
    const maxD = new Date(today.getTime() + (settings.max_advance_days || 60) * 86400000);
    const minIso = minD.toISOString().slice(0, 10);
    const maxIso = maxD.toISOString().slice(0, 10);

    if (date < minIso) {
      return res.json({ success: true, data: { date, is_blocked: true, reason: `Earliest available date is ${minIso}`, slots: [] } });
    }
    if (date > maxIso) {
      return res.json({ success: true, data: { date, is_blocked: true, reason: `Bookings open up to ${settings.max_advance_days} days ahead`, slots: [] } });
    }

    const blocked = await FloristBlockedDate.findOne({ where: { site_slug: catalogScope, blocked_date: date } });
    if (blocked) {
      return res.json({ success: true, data: { date, is_blocked: true, reason: blocked.reason || 'Store holiday', slots: [] } });
    }

    const slots = await FloristDeliverySlot.findAll({ where: { site_slug: catalogScope, is_active: true }, order: [['start_time', 'ASC']] });
    const nowIso = new Date().toISOString().slice(0, 10);
    const nowHM = new Date().toTimeString().slice(0, 5);

    const out = [];
    for (const s of slots) {
      const booked = await FloristOrder.count({
        where: {
          site_slug: catalogScope,
          delivery_date: date,
          delivery_slot_id: s.id,
          order_status: { [Op.ne]: 'CANCELLED' },
        },
      });
      const remaining = Math.max(0, s.max_capacity - booked);
      const isPast = date === nowIso && s.start_time <= nowHM;
      out.push({
        id: s.id,
        slot_label: s.slot_label,
        start_time: s.start_time,
        end_time: s.end_time,
        max_capacity: s.max_capacity,
        booked,
        remaining,
        is_past: isPast,
        available: remaining > 0 && !isPast,
      });
    }
    res.json({ success: true, data: { date, is_blocked: false, reason: null, slots: out } });
  } catch (err) {
    next(err);
  }
}

// Customer Auth (MVP phone-only with privacy protection)
async function customerRegister(req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    const phone = normalizePhone(req.body.phone || '');
    if (name.length < 2) return res.status(400).json({ success: false, message: 'Please enter your full name.' });
    if (phone.length < 9 || phone.length > 16) return res.status(400).json({ success: false, message: 'Please enter a valid mobile phone number.' });

    const existing = await FloristCustomer.findOne({ where: { phone } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This phone number is already registered. Please sign in instead.',
      });
    }

    const deviceToken = crypto.randomBytes(24).toString('hex');
    const hash = await bcrypt.hash(deviceToken, 10);
    const customer = await FloristCustomer.create({
      name,
      phone,
      device_token_hash: hash,
      phone_verified_at: null, // Explicitly unverified until OTP is configured
      is_active: true,
    });

    setCustomerCookies(res, customer, deviceToken);
    res.status(201).json({
      success: true,
      data: { id: customer.id, name: customer.name, phone: customer.phone, phone_verified_at: null },
    });
  } catch (err) {
    next(err);
  }
}

async function customerLogin(req, res, next) {
  try {
    const phone = normalizePhone(req.body.phone || '');
    const orderNumber = String(req.body.order_number || '').trim().toUpperCase();
    if (phone.length < 9 || phone.length > 16) return res.status(400).json({ success: false, message: 'Please enter a valid mobile phone number.' });

    const customer = await FloristCustomer.findOne({ where: { phone } });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Phone number not registered yet. Please create an account.' });
    }

    const cookieToken = req.cookies?.[DEVICE_COOKIE] || '';
    const deviceMatch = cookieToken && customer.device_token_hash ? await bcrypt.compare(cookieToken, customer.device_token_hash) : false;
    const orderCount = await FloristOrder.count({ where: { customer_id: customer.id } });

    let orderMatch = false;
    if (orderNumber) {
      orderMatch = (await FloristOrder.count({ where: { customer_id: customer.id, order_number: orderNumber } })) > 0;
    }

    if (!deviceMatch && !orderMatch && orderCount > 0) {
      return res.status(403).json({
        success: false,
        needs_verify: true,
        message: 'For your privacy on a new browser/device, please also enter one of your previous Order Numbers (e.g. FLR-...).',
      });
    }

    let nextToken = null;
    if (!deviceMatch) {
      nextToken = crypto.randomBytes(24).toString('hex');
      customer.device_token_hash = await bcrypt.hash(nextToken, 10);
      await customer.save();
    }

    setCustomerCookies(res, customer, nextToken);
    res.json({
      success: true,
      data: { id: customer.id, name: customer.name, phone: customer.phone, phone_verified_at: customer.phone_verified_at },
    });
  } catch (err) {
    next(err);
  }
}

function customerLogout(_req, res) {
  res.clearCookie(CUST_COOKIE, { path: '/' });
  res.json({ success: true });
}

async function customerMe(req, res) {
  const payload = getCustomerFromReq(req);
  if (!payload) return res.json({ success: true, data: null });
  const customer = await FloristCustomer.findByPk(payload.id, {
    attributes: ['id', 'name', 'phone', 'phone_verified_at', 'created_at'],
  });
  res.json({ success: true, data: customer || null });
}

async function placeOrder(req, res, next) {
  const siteSlug = resolveSiteSlug(req);
  const catalogScope = resolveCatalogScope(req);
  const cust = getCustomerFromReq(req);

  let items = req.body.items;
  if (typeof items === 'string') {
    try {
      items = JSON.parse(items);
    } catch {
      items = [];
    }
  }

  const {
    recipient_name,
    recipient_phone,
    delivery_address,
    delivery_date,
    delivery_slot_id,
    gift_message = '',
    special_instructions = '',
    idempotency_key,
    guest_name,
    guest_phone,
    is_guest,
    payment_method = 'QRIS',
    delivery_zone_key = '',
    venue_name = '',
    board_title = '',
    board_recipient = '',
    board_sender = '',
    board_notes = '',
  } = req.body;

  const allowGuest =
    siteSlug.startsWith('bungapapan') || is_guest === true || is_guest === 'true' || is_guest === '1' || Boolean(guest_phone);
  const isGuestOrder = !cust && allowGuest;

  if (!cust && !isGuestOrder) {
    return res.status(401).json({ success: false, message: 'Please log in or register first.' });
  }
  const cleanGuestName = String(guest_name || recipient_name || '').trim();
  const cleanGuestPhone = normalizePhone(guest_phone || recipient_phone || '');
  if (isGuestOrder && (cleanGuestName.length < 2 || cleanGuestPhone.length < 9)) {
    return res.status(400).json({ success: false, message: 'Nama dan nomor WhatsApp pemesan wajib diisi.' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Your cart is empty.' });
  }
  if (!recipient_name || !recipient_phone || !delivery_address || !delivery_date || !delivery_slot_id) {
    return res.status(400).json({ success: false, message: 'Please complete all required delivery fields.' });
  }

  if (idempotency_key) {
    const dupWhere = { idempotency_key: String(idempotency_key), site_slug: catalogScope };
    if (cust) dupWhere.customer_id = cust.id;
    const dup = await FloristOrder.findOne({ where: dupWhere });
    if (dup) {
      if (isGuestOrder) addGuestOrderCookie(req, res, dup.order_number);
      return res.json({ success: true, data: attachTrackingToken(dup) });
    }
  }

  const settings = await getSettingsRow(siteSlug);
  const t = await sequelize.transaction();
  let savedLogoName = null;
  try {
    const blocked = await FloristBlockedDate.findOne({
      where: { site_slug: catalogScope, blocked_date: delivery_date },
      transaction: t,
    });
    if (blocked) {
      throw Object.assign(new Error(`Tanggal tidak tersedia: ${blocked.reason || 'Toko libur'}`), { status: 400 });
    }

    const slot = await FloristDeliverySlot.findOne({
      where: { id: Number(delivery_slot_id), site_slug: catalogScope, is_active: true },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!slot) throw Object.assign(new Error('Slot pengiriman tidak tersedia.'), { status: 400 });

    const booked = await FloristOrder.count({
      where: { site_slug: catalogScope, delivery_date, delivery_slot_id: slot.id, order_status: { [Op.ne]: 'CANCELLED' } },
      transaction: t,
    });
    if (booked >= slot.max_capacity) {
      throw Object.assign(new Error('Slot waktu yang dipilih sudah penuh. Silakan pilih slot lain.'), { status: 400 });
    }

    let subtotal = 0;
    const lineItems = [];
    for (const entry of items) {
      const qty = Math.max(1, Math.min(50, parseInt(entry.quantity, 10) || 1));
      const product = await FloristProduct.findOne({
        where: { id: Number(entry.product_id), site_slug: catalogScope, is_active: true },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!product || !product.is_available) {
        throw Object.assign(new Error('Salah satu produk sedang tidak tersedia.'), { status: 400 });
      }
      if (product.stock < qty) {
        throw Object.assign(new Error(`Stok tidak cukup untuk ${product.name_id || product.name}.`), { status: 400 });
      }
      const unitPrice = Number(product.price);
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      const imgs = parseImages(product.images_json);
      lineItems.push({
        product_id: product.id,
        product_name: product.name_id && product.name_id !== product.name ? `${product.name_id} (${product.name})` : product.name,
        product_image: imgs[0] || (siteSlug.startsWith('bungapapan') ? '/assets/bungapapan1/papan-opening.jpg' : '/assets/ecomflorist1/prod-blush-roses.jpg'),
        size_spec: product.size_spec || null,
        board_title: String(entry.board_title || board_title || '').trim() || null,
        board_recipient: String(entry.board_recipient || board_recipient || '').trim() || null,
        board_sender: String(entry.board_sender || board_sender || '').trim() || null,
        unit_price: unitPrice,
        quantity: qty,
        line_total: lineTotal,
      });
      product.stock -= qty;
      await product.save({ transaction: t });
    }

    // Server-side transparent delivery fee calculation (never trust client fee)
    const zones = parseJsonArray(settings.delivery_zones_json);
    let deliveryFee = 0;
    let deliveryZoneLabel = null;
    if (zones.length > 0 && siteSlug.startsWith('bungapapan')) {
      const matchedZone = zones.find((z) => z.key === delivery_zone_key) || zones[0];
      deliveryFee = Math.max(0, Number(matchedZone?.fee || 0));
      deliveryZoneLabel = matchedZone?.label_id || matchedZone?.label_en || matchedZone?.key || null;
    } else {
      const freeMin = Number(settings.free_delivery_min || 0);
      const baseFee = Number(settings.delivery_fee || 0);
      deliveryFee = freeMin > 0 && subtotal >= freeMin ? 0 : baseFee;
    }
    const totalAmount = subtotal + deliveryFee;

    let orderNumber = generateOrderNumber(siteSlug);
    while (await FloristOrder.count({ where: { order_number: orderNumber }, transaction: t })) {
      orderNumber = generateOrderNumber(siteSlug);
    }

    if (req.file) {
      const safeExt = path.extname(req.file.originalname || '').toLowerCase().replace(/[^a-z.]/g, '') || '.png';
      savedLogoName = `logo_${orderNumber}_${crypto.randomBytes(5).toString('hex')}${safeExt}`;
      fs.renameSync(req.file.path, path.join(PRIVATE_LOGO_DIR, savedLogoName));
    }

    const cleanPayMethod = String(payment_method || 'QRIS').toUpperCase() === 'TRANSFER' ? 'TRANSFER' : 'QRIS';

    const order = await FloristOrder.create(
      {
        site_slug: catalogScope,
        order_number: orderNumber,
        customer_id: cust ? cust.id : null,
        is_guest: isGuestOrder,
        guest_name: isGuestOrder ? cleanGuestName : (cust?.name || null),
        guest_phone: isGuestOrder ? cleanGuestPhone : (cust?.phone || null),
        payment_method: cleanPayMethod,
        delivery_zone_label: deliveryZoneLabel,
        venue_name: String(venue_name || '').trim() || null,
        board_title: String(board_title || '').trim() || null,
        board_recipient: String(board_recipient || '').trim() || null,
        board_sender: String(board_sender || '').trim() || null,
        board_notes: String(board_notes || '').trim() || null,
        board_logo_path: savedLogoName,
        delivery_slot_id: slot.id,
        recipient_name: String(recipient_name).trim(),
        recipient_phone: normalizePhone(recipient_phone),
        delivery_address: String(delivery_address).trim(),
        delivery_date,
        delivery_time: slot.slot_label,
        gift_message: String(gift_message || '').trim(),
        special_instructions: String(special_instructions || '').trim(),
        subtotal,
        delivery_fee: deliveryFee,
        total_amount: totalAmount,
        payment_status: 'UNPAID',
        order_status: 'WAITING FOR PAYMENT',
        idempotency_key: idempotency_key ? String(idempotency_key) : null,
      },
      { transaction: t }
    );

    for (const li of lineItems) {
      await FloristOrderItem.create({ ...li, order_id: order.id }, { transaction: t });
    }

    await FloristStatusHistory.create(
      {
        order_id: order.id,
        status: 'WAITING FOR PAYMENT',
        notes: isGuestOrder
          ? `Pesanan cepat tanpa login dibuat via ${cleanPayMethod}. Harga final nett tanpa biaya tambahan.`
          : `Order created. Waiting for ${cleanPayMethod} payment and proof upload.`,
        actor_label: isGuestOrder ? `${cleanGuestName} (Guest)` : cust.name,
      },
      { transaction: t }
    );

    await t.commit();
    if (isGuestOrder) addGuestOrderCookie(req, res, order.order_number);
    res.status(201).json({ success: true, data: attachTrackingToken(order) });
  } catch (err) {
    await t.rollback();
    if (savedLogoName) {
      try {
        fs.unlinkSync(path.join(PRIVATE_LOGO_DIR, savedLogoName));
      } catch {
        // ignore cleanup error
      }
    }
    next(err);
  }
}

async function trackGuestOrder(req, res, next) {
  try {
    const orderNumber = String(req.body.order_number || '').trim().toUpperCase();
    const phone = normalizePhone(req.body.phone || '');
    if (!orderNumber || phone.length < 6) {
      return res.status(400).json({ success: false, message: 'Masukkan Nomor Pesanan dan Nomor WhatsApp pemesan.' });
    }

    const order = await FloristOrder.findOne({
      where: { order_number: orderNumber },
      include: [
        { model: FloristCustomer, as: 'customer', attributes: ['id', 'name', 'phone', 'phone_verified_at'] },
        { model: FloristOrderItem, as: 'items' },
        { model: FloristPayment, as: 'payments' },
        { model: FloristDeliveryProof, as: 'delivery_proofs' },
        { model: FloristStatusHistory, as: 'history' },
      ],
      order: [
        [{ model: FloristPayment, as: 'payments' }, 'id', 'DESC'],
        [{ model: FloristDeliveryProof, as: 'delivery_proofs' }, 'id', 'DESC'],
        [{ model: FloristStatusHistory, as: 'history' }, 'id', 'ASC'],
      ],
    });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Nomor pesanan tidak ditemukan. Periksa kembali kode pesanan Anda.' });
    }

    const validPhones = [
      normalizePhone(order.guest_phone || ''),
      normalizePhone(order.recipient_phone || ''),
      normalizePhone(order.customer?.phone || ''),
    ].filter(Boolean);

    const matched = validPhones.some((vp) => vp === phone || (phone.length >= 4 && vp.endsWith(phone)));
    if (!matched) {
      return res.status(403).json({ success: false, message: 'Nomor WhatsApp tidak cocok dengan pesanan tersebut.' });
    }

    addGuestOrderCookie(req, res, order.order_number);
    res.json({ success: true, data: attachTrackingToken(order) });
  } catch (err) {
    next(err);
  }
}

async function listCustomerOrders(req, res, next) {
  try {
    const cust = getCustomerFromReq(req);
    const catalogScope = req.query.site ? resolveCatalogScope(req) : null;
    if (!cust) {
      const guestNums = getGuestOrderNumbers(req);
      if (guestNums.length === 0) return res.status(401).json({ success: false, message: 'Unauthorized' });
      const where = { order_number: { [Op.in]: guestNums } };
      if (catalogScope) where.site_slug = catalogScope;
      const orders = await FloristOrder.findAll({
        where,
        include: [
          { model: FloristOrderItem, as: 'items' },
          { model: FloristDeliveryProof, as: 'delivery_proofs' },
        ],
        order: [['created_at', 'DESC']],
      });
      return res.json({ success: true, data: attachTrackingToken(orders) });
    }

    const where = { customer_id: cust.id };
    if (catalogScope) where.site_slug = catalogScope;
    const orders = await FloristOrder.findAll({
      where,
      include: [
        { model: FloristOrderItem, as: 'items' },
        { model: FloristDeliveryProof, as: 'delivery_proofs' },
      ],
      order: [['created_at', 'DESC']],
    });
    res.json({ success: true, data: attachTrackingToken(orders) });
  } catch (err) {
    next(err);
  }
}

async function getCustomerOrderDetail(req, res, next) {
  try {
    const order = await FloristOrder.findOne({
      where: { order_number: req.params.orderNumber },
      include: [
        { model: FloristCustomer, as: 'customer', attributes: ['id', 'name', 'phone', 'phone_verified_at'] },
        { model: FloristOrderItem, as: 'items' },
        { model: FloristPayment, as: 'payments' },
        { model: FloristDeliveryProof, as: 'delivery_proofs' },
        { model: FloristStatusHistory, as: 'history' },
      ],
      order: [
        [{ model: FloristPayment, as: 'payments' }, 'id', 'DESC'],
        [{ model: FloristDeliveryProof, as: 'delivery_proofs' }, 'id', 'DESC'],
        [{ model: FloristStatusHistory, as: 'history' }, 'id', 'ASC'],
      ],
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!canAccessOrder(req, order)) {
      return res.status(401).json({ success: false, message: 'Masukkan Nomor Pesanan & Nomor WA untuk membuka detail.' });
    }
    if (verifyTrackingToken(order.order_number, req.query?.t || '')) {
      addGuestOrderCookie(req, res, order.order_number);
    }
    res.json({ success: true, data: attachTrackingToken(order) });
  } catch (err) {
    next(err);
  }
}

async function uploadPaymentProof(req, res, next) {
  try {
    const order = await FloristOrder.findOne({ where: { order_number: req.params.orderNumber } });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const cust = getCustomerFromReq(req);
    const bodyPhone = normalizePhone(req.body.phone || '');
    const phoneMatch =
      bodyPhone.length >= 6 &&
      [normalizePhone(order.guest_phone || ''), normalizePhone(order.recipient_phone || '')].some(
        (vp) => vp && (vp === bodyPhone || vp.endsWith(bodyPhone))
      );

    if (!canAccessOrder(req, order) && !phoneMatch) {
      return res.status(401).json({ success: false, message: 'Verifikasi Nomor Pesanan & Nomor WA diperlukan.' });
    }
    if (order.payment_status === 'CONFIRMED' || order.order_status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Status pesanan tidak memungkinkan unggah bukti lagi.' });
    }
    if (!req.file) return res.status(400).json({ success: false, message: 'Silakan lampirkan foto bukti transfer/QRIS (JPG/PNG/WEBP).' });

    const safeExt = path.extname(req.file.originalname || '').toLowerCase().replace(/[^a-z.]/g, '') || '.png';
    const destName = `pay_${order.order_number}_${crypto.randomBytes(6).toString('hex')}${safeExt}`;
    fs.renameSync(req.file.path, path.join(PRIVATE_PAYMENT_DIR, destName));

    const payMethod = String(req.body.payment_method || order.payment_method || 'QRIS').toUpperCase() === 'TRANSFER' ? 'TRANSFER' : 'QRIS';
    await FloristPayment.create({
      order_id: order.id,
      payment_method: payMethod,
      amount: order.total_amount,
      proof_image: destName,
      verification_status: 'PENDING',
    });

    // NEVER auto-approve payment! Owner must verify manually.
    await order.update({
      payment_method: payMethod,
      payment_status: 'WAITING_VERIFICATION',
      order_status: 'WAITING FOR PAYMENT VERIFICATION',
    });

    await FloristStatusHistory.create({
      order_id: order.id,
      status: 'WAITING FOR PAYMENT VERIFICATION',
      notes: `Bukti pembayaran ${payMethod} diunggah. Menunggu verifikasi manual pemilik toko.`,
      actor_label: cust?.name || order.guest_name || 'Guest',
    });

    if (order.is_guest) addGuestOrderCookie(req, res, order.order_number);
    res.json({ success: true, message: 'Bukti pembayaran berhasil diunggah! Menunggu verifikasi manual.' });
  } catch (err) {
    next(err);
  }
}

async function streamPaymentMedia(req, res, next) {
  try {
    const payment = await FloristPayment.findByPk(req.params.id, { include: [{ model: FloristOrder, as: 'order' }] });
    if (!payment || !payment.proof_image) return res.status(404).end();
    if (!canAccessOrder(req, payment.order)) return res.status(404).end();

    const full = path.join(PRIVATE_PAYMENT_DIR, path.basename(payment.proof_image));
    if (!fs.existsSync(full)) return res.status(404).end();
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(full);
  } catch (err) {
    next(err);
  }
}

async function streamDeliveryMedia(req, res, next) {
  try {
    const proof = await FloristDeliveryProof.findByPk(req.params.id, { include: [{ model: FloristOrder, as: 'order' }] });
    if (!proof || !proof.photo_path) return res.status(404).end();
    if (!canAccessOrder(req, proof.order)) return res.status(404).end();

    const full = path.join(PRIVATE_DELIVERY_DIR, path.basename(proof.photo_path));
    if (!fs.existsSync(full)) return res.status(404).end();
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(full);
  } catch (err) {
    next(err);
  }
}

async function streamBoardLogoMedia(req, res, next) {
  try {
    const order = await FloristOrder.findByPk(req.params.orderId);
    if (!order || !order.board_logo_path) return res.status(404).end();
    if (!canAccessOrder(req, order)) return res.status(404).end();

    const full = path.join(PRIVATE_LOGO_DIR, path.basename(order.board_logo_path));
    if (!fs.existsSync(full)) return res.status(404).end();
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(full);
  } catch (err) {
    next(err);
  }
}

async function streamPreDeliveryMedia(req, res, next) {
  try {
    const order = await FloristOrder.findByPk(req.params.orderId);
    if (!order || !order.pre_delivery_photo_path) return res.status(404).end();
    if (!canAccessOrder(req, order)) return res.status(404).end();

    const full = path.join(PRIVATE_PRE_DELIVERY_DIR, path.basename(order.pre_delivery_photo_path));
    if (!fs.existsSync(full)) return res.status(404).end();
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(full);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// OWNER ADMIN ENDPOINTS
// ==========================================

async function adminOverview(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const scopeWhere = { site_slug: catalogScope };
    const [totalOrders, awaitingVerify, processing, onDelivery, completed, totalCustomers, confirmedRow, upcoming] = await Promise.all([
      FloristOrder.count({ where: scopeWhere }),
      FloristOrder.count({ where: { ...scopeWhere, order_status: 'WAITING FOR PAYMENT VERIFICATION' } }),
      FloristOrder.count({ where: { ...scopeWhere, order_status: 'PROCESSING' } }),
      FloristOrder.count({ where: { ...scopeWhere, order_status: 'ON DELIVERY' } }),
      FloristOrder.count({ where: { ...scopeWhere, order_status: 'COMPLETED' } }),
      catalogScope.startsWith('bungapapan')
        ? FloristOrder.count({ where: scopeWhere })
        : FloristCustomer.count(),
      FloristOrder.sum('total_amount', { where: { ...scopeWhere, payment_status: 'CONFIRMED' } }),
      FloristOrder.findAll({
        where: { ...scopeWhere, delivery_date: { [Op.gte]: new Date().toISOString().slice(0, 10) }, order_status: { [Op.notIn]: ['COMPLETED', 'CANCELLED'] } },
        include: [{ model: FloristCustomer, as: 'customer', attributes: ['name', 'phone'] }],
        order: [['delivery_date', 'ASC']],
        limit: 8,
      }),
    ]);

    res.json({
      success: true,
      data: {
        stats: { totalOrders, awaitingVerify, processing, onDelivery, completed, totalCustomers, totalSales: Number(confirmedRow || 0) },
        upcoming,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function adminGetSettings(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    res.json({ success: true, data: await getSettingsRow(siteSlug) });
  } catch (err) {
    next(err);
  }
}

async function adminUpdateSettings(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const row = await getSettingsRow(siteSlug);
    const fields = [
      'store_name', 'store_tagline', 'store_address', 'store_phone', 'whatsapp_number',
      'store_email', 'store_hours', 'currency_symbol', 'announcement_text', 'announcement_text_en',
      'theme_primary', 'theme_accent', 'theme_accent_deep', 'theme_bg', 'theme_hero_accent',
      'hero_badge', 'hero_badge_id', 'hero_title', 'hero_title_id',
      'hero_title_accent', 'hero_title_accent_id', 'hero_subtitle', 'hero_subtitle_id',
      'about_kicker', 'about_kicker_id', 'about_title', 'about_title_id',
      'about_body', 'about_body_id',
      'qris_account_name', 'payment_instructions', 'delivery_fee', 'free_delivery_min',
      'min_lead_days', 'max_advance_days', 'instagram_url', 'tiktok_url', 'facebook_url',
      'ga_measurement_id', 'gsc_verification', 'seo_description', 'social_links_json', 'trust_items_json',
      'frame_config_json', 'bank_accounts_json', 'delivery_zones_json', 'transparency_note_id', 'transparency_note_en',
      'pickup_fee_note_id', 'pickup_fee_note_en',
    ];
    const patch = {};
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        patch[f] = f === 'whatsapp_number' || f === 'store_phone' ? normalizePhone(req.body[f]) : req.body[f];
      }
    }
    for (const bf of ['show_social_media', 'show_announcement', 'show_hero_badge', 'show_hero_title', 'show_hero_subtitle']) {
      if (req.body[bf] !== undefined) {
        patch[bf] = req.body[bf] === 'true' || req.body[bf] === true || req.body[bf] === '1';
      }
    }
    if (req.files?.qris_image?.[0]) {
      patch.qris_image = `/uploads/florist/${req.files.qris_image[0].filename}`;
    }
    if (req.files?.store_logo?.[0]) {
      patch.store_logo = `/uploads/florist/${req.files.store_logo[0].filename}`;
    }
    if (req.files?.about_image?.[0]) {
      patch.about_image = `/uploads/florist/${req.files.about_image[0].filename}`;
    }
    if (req.files?.hero_image?.[0]) {
      patch.hero_image = `/uploads/florist/${req.files.hero_image[0].filename}`;
    }
    await row.update(patch);
    res.json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
}

async function adminListProducts(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const rows = await FloristProduct.findAll({
      where: { site_slug: catalogScope },
      include: [{ model: FloristCategory, as: 'category' }, { model: FloristCategory, as: 'occasion' }],
      order: [['id', 'DESC']],
    });
    res.json({ success: true, data: rows.map(serializeProduct) });
  } catch (err) {
    next(err);
  }
}

async function adminCreateProduct(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const name = String(req.body.name || req.body.name_id || '').trim();
    const nameId = String(req.body.name_id || name).trim();
    if (!name) return res.status(400).json({ success: false, message: 'Nama produk wajib diisi.' });
    let slug = slugify(name);
    if (await FloristProduct.count({ where: { site_slug: catalogScope, slug } })) slug = `${slug}-${Date.now()}`;

    const uploaded = (req.files || []).map((f) => `/uploads/florist/${f.filename}`);
    const defaultImg = catalogScope.startsWith('bungapapan') ? '/assets/bungapapan1/papan-opening.jpg' : '/assets/ecomflorist1/prod-blush-roses.jpg';
    const row = await FloristProduct.create({
      site_slug: catalogScope,
      category_id: Number(req.body.category_id),
      occasion_id: req.body.occasion_id ? Number(req.body.occasion_id) : null,
      name,
      name_id: nameId,
      slug,
      size_spec: req.body.size_spec ? String(req.body.size_spec).trim() : null,
      material_type: req.body.material_type ? String(req.body.material_type).trim() : null,
      lead_time_hours: req.body.lead_time_hours ? Number(req.body.lead_time_hours) : null,
      price_includes_note: req.body.price_includes_note ? String(req.body.price_includes_note).trim() : null,
      description: req.body.description || req.body.description_id || '',
      description_id: req.body.description_id || req.body.description || '',
      price: Number(req.body.price || 0),
      stock: Number(req.body.stock || 0),
      images_json: uploaded.length > 0 ? uploaded : [defaultImg],
      is_available: req.body.is_available === 'true' || req.body.is_available === true || req.body.is_available === '1',
      is_featured: req.body.is_featured === 'true' || req.body.is_featured === true || req.body.is_featured === '1',
      is_bestseller: req.body.is_bestseller === 'true' || req.body.is_bestseller === true || req.body.is_bestseller === '1',
      is_active: req.body.is_active === undefined ? true : req.body.is_active === 'true' || req.body.is_active === true || req.body.is_active === '1',
    });
    res.status(201).json({ success: true, data: serializeProduct(row) });
  } catch (err) {
    next(err);
  }
}

async function adminUpdateProduct(req, res, next) {
  try {
    const row = await FloristProduct.findByPk(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Product not found' });

    const existingImgs = req.body.existing_images ? parseImages(req.body.existing_images) : parseImages(row.images_json);
    const uploaded = (req.files || []).map((f) => `/uploads/florist/${f.filename}`);
    const nextImgs = [...existingImgs, ...uploaded];

    await row.update({
      category_id: req.body.category_id ? Number(req.body.category_id) : row.category_id,
      occasion_id: req.body.occasion_id === '' ? null : (req.body.occasion_id ? Number(req.body.occasion_id) : row.occasion_id),
      name: req.body.name !== undefined ? String(req.body.name).trim() : row.name,
      name_id: req.body.name_id !== undefined ? String(req.body.name_id).trim() : row.name_id,
      size_spec: req.body.size_spec !== undefined ? (String(req.body.size_spec).trim() || null) : row.size_spec,
      material_type: req.body.material_type !== undefined ? (String(req.body.material_type).trim() || null) : row.material_type,
      lead_time_hours: req.body.lead_time_hours !== undefined ? (req.body.lead_time_hours ? Number(req.body.lead_time_hours) : null) : row.lead_time_hours,
      price_includes_note: req.body.price_includes_note !== undefined ? (String(req.body.price_includes_note).trim() || null) : row.price_includes_note,
      description: req.body.description !== undefined ? req.body.description : row.description,
      description_id: req.body.description_id !== undefined ? req.body.description_id : row.description_id,
      price: req.body.price !== undefined ? Number(req.body.price) : row.price,
      stock: req.body.stock !== undefined ? Number(req.body.stock) : row.stock,
      images_json: nextImgs,
      is_available: req.body.is_available !== undefined ? (req.body.is_available === 'true' || req.body.is_available === true || req.body.is_available === '1') : row.is_available,
      is_featured: req.body.is_featured !== undefined ? (req.body.is_featured === 'true' || req.body.is_featured === true || req.body.is_featured === '1') : row.is_featured,
      is_bestseller: req.body.is_bestseller !== undefined ? (req.body.is_bestseller === 'true' || req.body.is_bestseller === true || req.body.is_bestseller === '1') : row.is_bestseller,
      is_active: req.body.is_active !== undefined ? (req.body.is_active === 'true' || req.body.is_active === true || req.body.is_active === '1') : row.is_active,
    });
    res.json({ success: true, data: serializeProduct(row) });
  } catch (err) {
    next(err);
  }
}

function parseFlexibleNumber(val, fallback = NaN) {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'number') return Number.isFinite(val) ? val : fallback;
  const cleaned = String(val)
    .trim()
    .replace(/rp\.?\s*/gi, '')
    .replace(/\s+/g, '');
  if (!cleaned) return fallback;
  // Handle Indonesian thousands format like 450.000 or 450.000,50
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(cleaned)) {
    const n = Number(cleaned.replace(/\./g, '').replace(',', '.'));
    return Number.isFinite(n) ? n : fallback;
  }
  // Handle comma thousands format like 450,000
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(cleaned)) {
    const n = Number(cleaned.replace(/,/g, ''));
    return Number.isFinite(n) ? n : fallback;
  }
  const n = Number(cleaned.replace(',', '.'));
  return Number.isFinite(n) ? n : fallback;
}

function parseBoolFlag(val, fallback = false) {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val === 1;
  const s = String(val).trim().toLowerCase();
  if (['1', 'true', 'ya', 'yes', 'y', 'aktif', 'active'].includes(s)) return true;
  if (['0', 'false', 'tidak', 'no', 'n', 'nonaktif', 'inactive'].includes(s)) return false;
  return fallback;
}

function splitImageNames(val) {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val
      .map((s) => String(s || '').trim().replace(/^.*[\\/]/, ''))
      .filter(Boolean);
  }
  return String(val)
    .split(/[;,\n]+/)
    .map((s) => s.trim().replace(/^.*[\\/]/, ''))
    .filter(Boolean);
}

async function adminBulkImportProducts(req, res, next) {
  const uploadedFiles = Array.isArray(req.files) ? req.files : [];
  const usedFileIndices = new Set();

  const cleanupUnusedFiles = () => {
    uploadedFiles.forEach((f, idx) => {
      if (!usedFileIndices.has(idx) && f?.path) {
        try {
          if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
        } catch {
          // ignore cleanup error
        }
      }
    });
  };

  try {
    let rows = [];
    try {
      rows = typeof req.body.rows === 'string' ? JSON.parse(req.body.rows) : req.body.rows;
    } catch {
      cleanupUnusedFiles();
      return res.status(400).json({ success: false, message: 'Format data produk (rows) tidak valid.' });
    }
    if (!Array.isArray(rows) || rows.length === 0) {
      cleanupUnusedFiles();
      return res.status(400).json({ success: false, message: 'Tidak ada baris produk untuk diimpor.' });
    }
    if (rows.length > 500) {
      cleanupUnusedFiles();
      return res.status(400).json({ success: false, message: 'Maksimal 500 produk per sekali import.' });
    }

    let imageMap = {};
    if (req.body.image_map) {
      try {
        imageMap = typeof req.body.image_map === 'string' ? JSON.parse(req.body.image_map) : req.body.image_map;
      } catch {
        imageMap = {};
      }
    }
    const normalizedImageMap = {};
    if (imageMap && typeof imageMap === 'object') {
      Object.entries(imageMap).forEach(([k, idx]) => {
        const key = String(k || '').trim().replace(/^.*[\\/]/, '').toLowerCase();
        const fileIdx = Number(idx);
        if (key && Number.isInteger(fileIdx) && fileIdx >= 0 && fileIdx < uploadedFiles.length) {
          normalizedImageMap[key] = fileIdx;
        }
      });
    }
    // Also fallback to direct originalname matching if image_map missed a file
    uploadedFiles.forEach((f, idx) => {
      const base = String(f.originalname || '').trim().replace(/^.*[\\/]/, '').toLowerCase();
      if (base && normalizedImageMap[base] === undefined) {
        normalizedImageMap[base] = idx;
      }
    });

    const catalogScope = resolveCatalogScope(req);
    const mode = req.body.mode === 'update' ? 'update' : 'skip';

    const [allCategories, existingProducts] = await Promise.all([
      FloristCategory.findAll({ where: { site_slug: catalogScope } }),
      FloristProduct.findAll({ where: { site_slug: catalogScope } }),
    ]);

    const categoryMap = new Map();
    const occasionMap = new Map();
    for (const c of allCategories) {
      const targetMap = c.type === 'occasion' ? occasionMap : categoryMap;
      [c.slug, c.name_id, c.name].forEach((label) => {
        if (label) targetMap.set(String(label).trim().toLowerCase(), c.id);
      });
      if (c.slug) targetMap.set(slugify(c.slug), c.id);
      if (c.name_id) targetMap.set(slugify(c.name_id), c.id);
      if (c.name) targetMap.set(slugify(c.name), c.id);
    }

    const bySlug = new Map();
    const byNameId = new Map();
    const byNameEn = new Map();
    for (const p of existingProducts) {
      if (p.slug) bySlug.set(String(p.slug).toLowerCase(), p);
      if (p.name_id) byNameId.set(String(p.name_id).trim().toLowerCase(), p);
      if (p.name) byNameEn.set(String(p.name).trim().toLowerCase(), p);
    }

    const summary = {
      total: rows.length,
      created: 0,
      updated: 0,
      skipped: 0,
      failed: 0,
      errors: [],
      warnings: [],
    };

    const t = await sequelize.transaction();
    try {
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i] || {};
        const rowNum = Number(r.row_number) || i + 2;
        const nameId = String(r.nama_id || r.name_id || '').trim();
        const nameEn = String(r.nama_en || r.name || nameId).trim();
        const finalNameId = nameId || nameEn;

        if (!finalNameId) {
          summary.failed++;
          summary.errors.push({ row: rowNum, message: 'Nama produk (nama_id) wajib diisi.' });
          continue;
        }

        const catRaw = String(r.kategori || r.category || '').trim().toLowerCase();
        const categoryId = catRaw ? (categoryMap.get(catRaw) || categoryMap.get(slugify(catRaw))) : null;
        if (!categoryId) {
          summary.failed++;
          summary.errors.push({
            row: rowNum,
            name: finalNameId,
            message: catRaw ? `Kategori "${r.kategori || r.category}" tidak ditemukan.` : 'Kolom kategori wajib diisi.',
          });
          continue;
        }

        const occRaw = String(r.momen || r.occasion || '').trim().toLowerCase();
        let occasionId = null;
        if (occRaw) {
          occasionId = occasionMap.get(occRaw) || occasionMap.get(slugify(occRaw)) || null;
          if (!occasionId) {
            summary.warnings.push({
              row: rowNum,
              name: finalNameId,
              message: `Momen "${r.momen || r.occasion}" tidak ditemukan, dikosongkan.`,
            });
          }
        }

        const price = parseFlexibleNumber(r.harga ?? r.price, NaN);
        if (!Number.isFinite(price) || price < 0) {
          summary.failed++;
          summary.errors.push({ row: rowNum, name: finalNameId, message: 'Harga harus berupa angka >= 0.' });
          continue;
        }

        const stockNum = parseFlexibleNumber(r.stok ?? r.stock, 0);
        if (!Number.isFinite(stockNum) || stockNum < 0) {
          summary.failed++;
          summary.errors.push({ row: rowNum, name: finalNameId, message: 'Stok harus berupa angka >= 0.' });
          continue;
        }
        const stock = Math.round(stockNum);

        const descId = String(r.deskripsi_id ?? r.description_id ?? r.deskripsi_en ?? r.description ?? '').trim();
        const descEn = String(r.deskripsi_en ?? r.description ?? descId).trim();
        const isFeatured = parseBoolFlag(r.unggulan ?? r.is_featured, false);
        const isBestseller = parseBoolFlag(r.terlaris ?? r.is_bestseller, false);
        const isActive = parseBoolFlag(r.aktif ?? r.is_active, true);
        const isAvailable = parseBoolFlag(r.tersedia ?? r.is_available, true);

        const requestedPhotos = splitImageNames(r.foto ?? r.images);
        const matchedUrls = [];
        const missingPhotos = [];
        for (const imgName of requestedPhotos) {
          const key = imgName.toLowerCase();
          const fileIdx = normalizedImageMap[key];
          if (fileIdx !== undefined && uploadedFiles[fileIdx]) {
            matchedUrls.push(`/uploads/florist/${uploadedFiles[fileIdx].filename}`);
            usedFileIndices.add(fileIdx);
          } else {
            missingPhotos.push(imgName);
          }
        }

        const slugCandidateEn = slugify(nameEn);
        const slugCandidateId = slugify(finalNameId);
        const existing =
          bySlug.get(slugCandidateEn) ||
          bySlug.get(slugCandidateId) ||
          byNameId.get(finalNameId.toLowerCase()) ||
          byNameEn.get(nameEn.toLowerCase()) ||
          null;

        if (existing) {
          if (mode === 'skip') {
            summary.skipped++;
            continue;
          }
          const patch = {
            category_id: categoryId,
            occasion_id: occasionId !== null ? occasionId : existing.occasion_id,
            name: nameEn,
            name_id: finalNameId,
            description: descEn || existing.description,
            description_id: descId || existing.description_id,
            price,
            stock,
            is_featured: isFeatured,
            is_bestseller: isBestseller,
            is_active: isActive,
            is_available: isAvailable,
          };
          if (matchedUrls.length > 0) {
            patch.images_json = matchedUrls;
          }
          await existing.update(patch, { transaction: t });
          byNameId.set(finalNameId.toLowerCase(), existing);
          byNameEn.set(nameEn.toLowerCase(), existing);
          if (missingPhotos.length > 0) {
            summary.warnings.push({
              row: rowNum,
              name: finalNameId,
              message: `Foto tidak ditemukan: ${missingPhotos.join(', ')}.${matchedUrls.length === 0 ? ' Foto lama dipertahankan.' : ''}`,
            });
          }
          summary.updated++;
          continue;
        }

        let uniqueSlug = slugCandidateEn;
        let suffix = 2;
        while (bySlug.has(uniqueSlug.toLowerCase())) {
          uniqueSlug = `${slugCandidateEn}-${suffix++}`;
        }

        const defaultBulkImg = catalogScope.startsWith('bungapapan') ? '/assets/bungapapan1/papan-opening.jpg' : '/assets/ecomflorist1/prod-blush-roses.jpg';
        const imagesJson = matchedUrls.length > 0 ? matchedUrls : [defaultBulkImg];
        const created = await FloristProduct.create(
          {
            site_slug: catalogScope,
            category_id: categoryId,
            occasion_id: occasionId,
            name: nameEn,
            name_id: finalNameId,
            slug: uniqueSlug,
            size_spec: r.ukuran || r.size_spec || null,
            material_type: r.material || r.material_type || null,
            description: descEn,
            description_id: descId,
            price,
            stock,
            images_json: imagesJson,
            is_available: isAvailable,
            is_featured: isFeatured,
            is_bestseller: isBestseller,
            is_active: isActive,
          },
          { transaction: t }
        );

        bySlug.set(uniqueSlug.toLowerCase(), created);
        byNameId.set(finalNameId.toLowerCase(), created);
        byNameEn.set(nameEn.toLowerCase(), created);

        if (missingPhotos.length > 0) {
          summary.warnings.push({
            row: rowNum,
            name: finalNameId,
            message: `Foto tidak ditemukan: ${missingPhotos.join(', ')}.${matchedUrls.length === 0 ? ' Menggunakan foto default sementara.' : ''}`,
          });
        } else if (requestedPhotos.length === 0) {
          summary.warnings.push({
            row: rowNum,
            name: finalNameId,
            message: 'Kolom foto kosong. Menggunakan foto default sementara.',
          });
        }

        summary.created++;
      }

      await t.commit();
      cleanupUnusedFiles();
      res.json({ success: true, data: summary });
    } catch (err) {
      await t.rollback();
      throw err;
    }
  } catch (err) {
    cleanupUnusedFiles();
    next(err);
  }
}

async function adminDeleteProduct(req, res, next) {
  try {
    await FloristProduct.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function adminListCategories(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const rows = await FloristCategory.findAll({ where: { site_slug: catalogScope }, order: [['type', 'ASC'], ['sort_order', 'ASC']] });
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function adminCreateCategory(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const name = String(req.body.name || req.body.name_id || '').trim();
    let slug = slugify(name);
    if (await FloristCategory.count({ where: { site_slug: catalogScope, slug } })) slug = `${slug}-${Date.now()}`;
    const defaultImg = catalogScope.startsWith('bungapapan') ? '/assets/bungapapan1/papan-opening.jpg' : '/assets/ecomflorist1/prod-blush-roses.jpg';
    const row = await FloristCategory.create({
      site_slug: catalogScope,
      name,
      name_id: String(req.body.name_id || name).trim(),
      slug,
      type: req.body.type === 'occasion' ? 'occasion' : 'category',
      description: req.body.description || '',
      description_id: req.body.description_id || req.body.description || '',
      sort_order: Number(req.body.sort_order || 0),
      is_active: req.body.is_active !== 'false' && req.body.is_active !== false,
      image_url: req.file ? `/uploads/florist/${req.file.filename}` : defaultImg,
    });
    res.status(201).json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
}

async function adminDeleteCategory(req, res, next) {
  try {
    const used = await FloristProduct.count({ where: { category_id: req.params.id } });
    if (used > 0) return res.status(400).json({ success: false, message: 'Cannot delete a category that has products.' });
    await FloristCategory.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function adminListOrders(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const { q, payment_status, order_status, delivery_date } = req.query;
    const where = { site_slug: catalogScope };
    if (payment_status) where.payment_status = payment_status;
    if (order_status) where.order_status = order_status;
    if (delivery_date) where.delivery_date = delivery_date;
    if (q) {
      where[Op.or] = [
        { order_number: { [Op.like]: `%${q}%` } },
        { recipient_name: { [Op.like]: `%${q}%` } },
        { guest_name: { [Op.like]: `%${q}%` } },
        { board_recipient: { [Op.like]: `%${q}%` } },
        { board_sender: { [Op.like]: `%${q}%` } },
      ];
    }
    const orders = await FloristOrder.findAll({
      where,
      include: [
        { model: FloristCustomer, as: 'customer', attributes: ['id', 'name', 'phone'] },
        { model: FloristOrderItem, as: 'items' },
        { model: FloristPayment, as: 'payments' },
        { model: FloristDeliveryProof, as: 'delivery_proofs' },
        { model: FloristStatusHistory, as: 'history' },
      ],
      order: [
        ['created_at', 'DESC'],
        [{ model: FloristPayment, as: 'payments' }, 'id', 'DESC'],
        [{ model: FloristDeliveryProof, as: 'delivery_proofs' }, 'id', 'DESC'],
        [{ model: FloristStatusHistory, as: 'history' }, 'id', 'ASC'],
      ],
    });
    res.json({ success: true, data: attachTrackingToken(orders) });
  } catch (err) {
    next(err);
  }
}

async function adminVerifyPayment(req, res, next) {
  try {
    const order = await FloristOrder.findByPk(req.params.id, { include: [{ model: FloristPayment, as: 'payments' }] });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const latest = order.payments?.sort((a, b) => b.id - a.id)[0];
    if (latest) {
      await latest.update({ verification_status: 'APPROVED', rejection_reason: null, verified_by: req.user?.id || null, verified_at: new Date() });
    }
    await order.update({ payment_status: 'CONFIRMED', order_status: 'PAYMENT CONFIRMED' });
    await FloristStatusHistory.create({ order_id: order.id, status: 'PAYMENT CONFIRMED', notes: 'Payment manually verified by owner.', actor_label: req.user?.name || 'Owner' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function adminRejectPayment(req, res, next) {
  try {
    const order = await FloristOrder.findByPk(req.params.id, { include: [{ model: FloristPayment, as: 'payments' }] });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const reason = String(req.body.reason || 'Payment proof could not be verified.').trim();
    const latest = order.payments?.sort((a, b) => b.id - a.id)[0];
    if (latest) {
      await latest.update({ verification_status: 'REJECTED', rejection_reason: reason, verified_by: req.user?.id || null, verified_at: new Date() });
    }
    await order.update({ payment_status: 'REJECTED', order_status: 'PAYMENT REJECTED' });
    await FloristStatusHistory.create({ order_id: order.id, status: 'PAYMENT REJECTED', notes: reason, actor_label: req.user?.name || 'Owner' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function adminUpdateOrderStatus(req, res, next) {
  try {
    const order = await FloristOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const status = String(req.body.order_status || '').trim();
    const notes = String(req.body.notes || '').trim();
    await order.update({ order_status: status, owner_notes: req.body.owner_notes !== undefined ? req.body.owner_notes : order.owner_notes });
    await FloristStatusHistory.create({ order_id: order.id, status, notes: notes || `Status updated to ${status}`, actor_label: req.user?.name || 'Owner' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function adminUploadPreDeliveryPhoto(req, res, next) {
  try {
    const order = await FloristOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!req.file) return res.status(400).json({ success: false, message: 'Pilih foto hasil jadi papan terlebih dahulu.' });

    const safeExt = path.extname(req.file.originalname || '').toLowerCase().replace(/[^a-z.]/g, '') || '.png';
    const destName = `pre_${order.order_number}_${crypto.randomBytes(6).toString('hex')}${safeExt}`;
    fs.renameSync(req.file.path, path.join(PRIVATE_PRE_DELIVERY_DIR, destName));

    const notes = String(req.body.notes || 'Foto hasil jadi papan di workshop sebelum berangkat kirim.').trim();
    await order.update({
      pre_delivery_photo_path: destName,
      order_status: order.order_status === 'PAYMENT CONFIRMED' || order.order_status === 'PROCESSING' ? 'ON DELIVERY' : order.order_status,
    });
    await FloristStatusHistory.create({ order_id: order.id, status: order.order_status, notes, actor_label: req.user?.name || 'Owner' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function adminCompleteDelivery(req, res, next) {
  try {
    const order = await FloristOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload a delivery proof photo.' });

    const safeExt = path.extname(req.file.originalname || '').toLowerCase().replace(/[^a-z.]/g, '') || '.png';
    const destName = `deliv_${order.order_number}_${crypto.randomBytes(6).toString('hex')}${safeExt}`;
    fs.renameSync(req.file.path, path.join(PRIVATE_DELIVERY_DIR, destName));

    const notes = String(req.body.notes || 'Delivered safely and photographed by our florist team.').trim();
    await FloristDeliveryProof.create({ order_id: order.id, photo_path: destName, notes, uploaded_at: new Date() });
    await order.update({ order_status: 'COMPLETED' });
    await FloristStatusHistory.create({ order_id: order.id, status: 'COMPLETED', notes, actor_label: req.user?.name || 'Owner' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function adminListCustomers(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    if (catalogScope.startsWith('bungapapan')) {
      const guestRows = await sequelize.query(
        `SELECT COALESCE(NULLIF(o.guest_phone, ''), o.recipient_phone) AS phone,
          MAX(COALESCE(NULLIF(o.guest_name, ''), o.recipient_name)) AS name,
          COUNT(o.id) AS total_orders,
          COALESCE(SUM(CASE WHEN o.payment_status = 'CONFIRMED' THEN o.total_amount ELSE 0 END), 0) AS total_purchases,
          MAX(o.created_at) AS created_at,
          MIN(o.is_guest) AS is_guest
         FROM florist_orders o
         WHERE o.site_slug = :catalogScope
         GROUP BY COALESCE(NULLIF(o.guest_phone, ''), o.recipient_phone)
         ORDER BY created_at DESC`,
        { replacements: { catalogScope }, type: sequelize.QueryTypes.SELECT }
      );
      return res.json({ success: true, data: guestRows });
    }
    const rows = await sequelize.query(
      `SELECT c.id, c.name, c.phone, c.phone_verified_at, c.created_at,
        COUNT(o.id) AS total_orders,
        COALESCE(SUM(CASE WHEN o.payment_status = 'CONFIRMED' THEN o.total_amount ELSE 0 END), 0) AS total_purchases
       FROM florist_customers c
       LEFT JOIN florist_orders o ON o.customer_id = c.id AND o.site_slug = :catalogScope
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
      { replacements: { catalogScope }, type: sequelize.QueryTypes.SELECT }
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function adminCalendar(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const [slots, blockedDates, ordersByDate] = await Promise.all([
      FloristDeliverySlot.findAll({ where: { site_slug: catalogScope }, order: [['start_time', 'ASC']] }),
      FloristBlockedDate.findAll({ where: { site_slug: catalogScope }, order: [['blocked_date', 'ASC']] }),
      sequelize.query(
        `SELECT delivery_date, COUNT(*) AS cnt FROM florist_orders WHERE site_slug = :catalogScope AND order_status <> 'CANCELLED' GROUP BY delivery_date ORDER BY delivery_date ASC`,
        { replacements: { catalogScope }, type: sequelize.QueryTypes.SELECT }
      ),
    ]);
    res.json({ success: true, data: { slots, blockedDates, ordersByDate } });
  } catch (err) {
    next(err);
  }
}

async function adminSaveSlot(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const payload = {
      site_slug: catalogScope,
      slot_label: String(req.body.slot_label || '').trim(),
      start_time: String(req.body.start_time || '09:00'),
      end_time: String(req.body.end_time || '12:00'),
      max_capacity: Math.max(1, Number(req.body.max_capacity || 5)),
      is_active: req.body.is_active !== false,
    };
    const row = req.params.id
      ? await (await FloristDeliverySlot.findByPk(req.params.id)).update(payload)
      : await FloristDeliverySlot.create(payload);
    res.json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
}

async function adminBlockDate(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const d = String(req.body.blocked_date || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return res.status(400).json({ success: false, message: 'Invalid date.' });
    const [row] = await FloristBlockedDate.findOrCreate({
      where: { site_slug: catalogScope, blocked_date: d },
      defaults: { site_slug: catalogScope, reason: String(req.body.reason || 'Store holiday').trim() },
    });
    res.status(201).json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
}

async function adminUnblockDate(req, res, next) {
  try {
    await FloristBlockedDate.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function adminReports(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const from = String(req.query.from || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10));
    const to = String(req.query.to || new Date().toISOString().slice(0, 10));

    const [summaryRows, dailySales, bestSelling, statusSummary] = await Promise.all([
      sequelize.query(
        `SELECT COUNT(*) AS total_orders,
          COALESCE(SUM(CASE WHEN payment_status='CONFIRMED' THEN total_amount ELSE 0 END), 0) AS confirmed_revenue,
          COALESCE(SUM(CASE WHEN order_status='COMPLETED' THEN 1 ELSE 0 END), 0) AS completed_orders
         FROM florist_orders WHERE site_slug = :catalogScope AND DATE(created_at) BETWEEN :from AND :to`,
        { replacements: { catalogScope, from, to }, type: sequelize.QueryTypes.SELECT }
      ),
      sequelize.query(
        `SELECT DATE(created_at) AS sale_date, COUNT(*) AS orders_count,
          COALESCE(SUM(CASE WHEN payment_status='CONFIRMED' THEN total_amount ELSE 0 END), 0) AS revenue
         FROM florist_orders WHERE site_slug = :catalogScope AND DATE(created_at) BETWEEN :from AND :to
         GROUP BY DATE(created_at) ORDER BY sale_date DESC`,
        { replacements: { catalogScope, from, to }, type: sequelize.QueryTypes.SELECT }
      ),
      sequelize.query(
        `SELECT oi.product_name, SUM(oi.quantity) AS qty_sold, SUM(oi.line_total) AS revenue
         FROM florist_order_items oi INNER JOIN florist_orders o ON o.id = oi.order_id
         WHERE o.site_slug = :catalogScope AND o.payment_status='CONFIRMED' AND DATE(o.created_at) BETWEEN :from AND :to
         GROUP BY oi.product_name ORDER BY qty_sold DESC LIMIT 10`,
        { replacements: { catalogScope, from, to }, type: sequelize.QueryTypes.SELECT }
      ),
      sequelize.query(
        `SELECT order_status, COUNT(*) AS cnt FROM florist_orders
         WHERE site_slug = :catalogScope AND DATE(created_at) BETWEEN :from AND :to GROUP BY order_status`,
        { replacements: { catalogScope, from, to }, type: sequelize.QueryTypes.SELECT }
      ),
    ]);

    res.json({ success: true, data: { from, to, summary: summaryRows[0], dailySales, bestSelling, statusSummary } });
  } catch (err) {
    next(err);
  }
}

async function adminExportCsv(req, res, next) {
  try {
    const catalogScope = resolveCatalogScope(req);
    const from = String(req.query.from || '2020-01-01');
    const to = String(req.query.to || new Date().toISOString().slice(0, 10));
    const rows = await sequelize.query(
      `SELECT o.order_number, o.created_at, o.is_guest,
        COALESCE(NULLIF(o.guest_name, ''), c.name) AS customer_name,
        COALESCE(NULLIF(o.guest_phone, ''), c.phone) AS customer_phone,
        o.payment_method, o.delivery_zone_label, o.venue_name,
        o.board_title, o.board_recipient, o.board_sender,
        o.delivery_date, o.delivery_time, o.subtotal, o.delivery_fee, o.total_amount, o.payment_status, o.order_status
       FROM florist_orders o LEFT JOIN florist_customers c ON c.id = o.customer_id
       WHERE o.site_slug = :catalogScope AND DATE(o.created_at) BETWEEN :from AND :to ORDER BY o.created_at DESC`,
      { replacements: { catalogScope, from, to }, type: sequelize.QueryTypes.SELECT }
    );
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['Order Number', 'Order Date', 'Tipe', 'Pemesan', 'No WA', 'Metode Bayar', 'Zona Kirim', 'Lokasi/Gedung', 'Judul Papan', 'Penerima Papan', 'Pengirim Papan', 'Delivery Date', 'Time Slot', 'Subtotal', 'Ongkir Final', 'Total Final (Net)', 'Payment Status', 'Order Status'].join(',');
    const lines = rows.map((r) => [r.order_number, r.created_at, r.is_guest ? 'Guest' : 'Member', r.customer_name, r.customer_phone, r.payment_method, r.delivery_zone_label, r.venue_name, r.board_title, r.board_recipient, r.board_sender, r.delivery_date, r.delivery_time, r.subtotal, r.delivery_fee, r.total_amount, r.payment_status, r.order_status].map(esc).join(','));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${catalogScope}-sales-${from}-to-${to}.csv"`);
    res.send([header, ...lines].join('\n'));
  } catch (err) {
    next(err);
  }
}

async function adminListTestimonials(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const rows = await FloristTestimonial.findAll({ where: { site_slug: siteSlug }, order: [['id', 'DESC']] });
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function adminCreateTestimonial(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const customer_name = String(req.body.customer_name || '').trim();
    const quote = String(req.body.quote || '').trim();
    if (!customer_name || !quote) {
      return res.status(400).json({ success: false, message: 'Nama pelanggan dan ulasan Bahasa Indonesia wajib diisi.' });
    }
    const row = await FloristTestimonial.create({
      site_slug: siteSlug,
      customer_name,
      occasion: String(req.body.occasion || '').trim(),
      occasion_en: String(req.body.occasion_en || '').trim(),
      quote,
      quote_en: String(req.body.quote_en || '').trim(),
      rating: Math.max(1, Math.min(5, Number(req.body.rating || 5))),
      is_active: req.body.is_active !== false && req.body.is_active !== 'false' && req.body.is_active !== '0',
    });
    res.status(201).json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
}

async function adminUpdateTestimonial(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const row = await FloristTestimonial.findOne({ where: { id: req.params.id, site_slug: siteSlug } });
    if (!row) return res.status(404).json({ success: false, message: 'Testimoni tidak ditemukan.' });
    const patch = {};
    if (req.body.customer_name !== undefined) patch.customer_name = String(req.body.customer_name).trim();
    if (req.body.occasion !== undefined) patch.occasion = String(req.body.occasion).trim();
    if (req.body.occasion_en !== undefined) patch.occasion_en = String(req.body.occasion_en).trim();
    if (req.body.quote !== undefined) patch.quote = String(req.body.quote).trim();
    if (req.body.quote_en !== undefined) patch.quote_en = String(req.body.quote_en).trim();
    if (req.body.rating !== undefined) patch.rating = Math.max(1, Math.min(5, Number(req.body.rating || 5)));
    if (req.body.is_active !== undefined) {
      patch.is_active = req.body.is_active !== false && req.body.is_active !== 'false' && req.body.is_active !== '0';
    }
    await row.update(patch);
    res.json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
}

async function adminDeleteTestimonial(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    await FloristTestimonial.destroy({ where: { id: req.params.id, site_slug: siteSlug } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function adminListCustomMenus(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const rows = await FloristCustomMenu.findAll({
      where: { site_slug: siteSlug },
      order: [['is_system', 'DESC'], ['sort_order', 'ASC'], ['id', 'ASC']],
    });
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function adminCreateCustomMenu(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const menu_label_id = String(req.body.menu_label_id || '').trim();
    const title_id = String(req.body.title_id || '').trim();
    if (!menu_label_id || !title_id) {
      return res.status(400).json({ success: false, message: 'Label menu dan judul (Bahasa Indonesia) wajib diisi.' });
    }
    let slug = slugify(menu_label_id);
    if (await FloristCustomMenu.count({ where: { site_slug: siteSlug, slug } })) slug = `${slug}-${Date.now()}`;
    const row = await FloristCustomMenu.create({
      site_slug: siteSlug,
      slug,
      menu_label_id,
      menu_label_en: String(req.body.menu_label_en || '').trim(),
      kicker_id: String(req.body.kicker_id || '').trim(),
      kicker_en: String(req.body.kicker_en || '').trim(),
      title_id,
      title_en: String(req.body.title_en || '').trim(),
      body_id: String(req.body.body_id || '').trim(),
      body_en: String(req.body.body_en || '').trim(),
      image_url: req.file ? `/uploads/florist/${req.file.filename}` : '/assets/ecomflorist1/prod-white-lilies.jpg',
      show_cta: req.body.show_cta !== 'false' && req.body.show_cta !== false && req.body.show_cta !== '0',
      cta_label_id: String(req.body.cta_label_id || 'Lihat Katalog').trim(),
      cta_label_en: String(req.body.cta_label_en || 'Browse Catalog').trim(),
      cta_target: String(req.body.cta_target || 'shop').trim(),
      sort_order: Number(req.body.sort_order || 10),
      is_system: false,
      is_active: req.body.is_active !== 'false' && req.body.is_active !== false && req.body.is_active !== '0',
    });
    res.status(201).json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
}

async function adminUpdateCustomMenu(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const row = await FloristCustomMenu.findOne({ where: { id: req.params.id, site_slug: siteSlug } });
    if (!row) return res.status(404).json({ success: false, message: 'Menu tidak ditemukan.' });
    const patch = {};
    for (const f of ['menu_label_id', 'menu_label_en', 'kicker_id', 'kicker_en', 'title_id', 'title_en', 'body_id', 'body_en', 'cta_label_id', 'cta_label_en', 'cta_target']) {
      if (req.body[f] !== undefined) patch[f] = String(req.body[f]).trim();
    }
    if (req.body.show_cta !== undefined) {
      patch.show_cta = req.body.show_cta !== 'false' && req.body.show_cta !== false && req.body.show_cta !== '0';
    }
    if (req.body.sort_order !== undefined) patch.sort_order = Number(req.body.sort_order || 0);
    if (req.body.is_active !== undefined) {
      patch.is_active = req.body.is_active !== 'false' && req.body.is_active !== false && req.body.is_active !== '0';
    }
    if (req.file) {
      patch.image_url = `/uploads/florist/${req.file.filename}`;
    }
    await row.update(patch);
    res.json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
}

async function adminDeleteCustomMenu(req, res, next) {
  try {
    const siteSlug = resolveSiteSlug(req);
    const row = await FloristCustomMenu.findOne({ where: { id: req.params.id, site_slug: siteSlug } });
    if (!row) return res.status(404).json({ success: false, message: 'Menu tidak ditemukan.' });
    if (row.is_system) {
      return res.status(400).json({ success: false, message: 'Menu bawaan "Tentang" tidak dapat dihapus. Anda hanya bisa menonaktifkannya.' });
    }
    await row.destroy();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPublicBundle,
  listProducts,
  getProductBySlug,
  getAvailableSlots,
  customerRegister,
  customerLogin,
  customerLogout,
  customerMe,
  placeOrder,
  trackGuestOrder,
  listCustomerOrders,
  getCustomerOrderDetail,
  uploadPaymentProof,
  streamPaymentMedia,
  streamDeliveryMedia,
  streamBoardLogoMedia,
  streamPreDeliveryMedia,
  adminOverview,
  adminGetSettings,
  adminUpdateSettings,
  adminListProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminBulkImportProducts,
  adminDeleteProduct,
  adminListCategories,
  adminCreateCategory,
  adminDeleteCategory,
  adminListOrders,
  adminVerifyPayment,
  adminRejectPayment,
  adminUpdateOrderStatus,
  adminUploadPreDeliveryPhoto,
  adminCompleteDelivery,
  adminListCustomers,
  adminCalendar,
  adminSaveSlot,
  adminBlockDate,
  adminUnblockDate,
  adminReports,
  adminExportCsv,
  adminListTestimonials,
  adminCreateTestimonial,
  adminUpdateTestimonial,
  adminDeleteTestimonial,
  adminListCustomMenus,
  adminCreateCustomMenu,
  adminUpdateCustomMenu,
  adminDeleteCustomMenu,
};
