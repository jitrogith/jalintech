const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const {
  sequelize,
  ClientWebsite,
  Category,
  ServiceAcService,
  ServiceAcPortfolio,
  ServiceAcTestimonial,
  ServiceAcCustomer,
  ServiceAcRequest,
  ServiceAcConversionEvent,
} = require('../models');
const { ok, fail } = require('../utils/apiResponse');
const slugify = require('../utils/slugify');
const { buildDefaultSocialLinks, parseSocialLinks } = require('../utils/socialMedia');

const DEFAULT_FRAME_ORDER = [
  'hero',
  'services',
  'estimator',
  'booking',
  'portfolio',
  'testimonials',
  'location',
];

function parseFrameOrder(val, fallback = DEFAULT_FRAME_ORDER) {
  let list = [];
  if (Array.isArray(val)) {
    list = val;
  } else if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = trimmed.split(',').map((s) => s.trim());
      }
    } else if (trimmed) {
      list = trimmed.split(',').map((s) => s.trim());
    }
  }
  const clean = [];
  for (const item of list) {
    const key = String(item || '').trim();
    if (DEFAULT_FRAME_ORDER.includes(key) && !clean.includes(key)) {
      clean.push(key);
    }
  }
  const baseFallback = Array.isArray(fallback) ? fallback : DEFAULT_FRAME_ORDER;
  for (const key of baseFallback) {
    if (DEFAULT_FRAME_ORDER.includes(key) && !clean.includes(key)) {
      clean.push(key);
    }
  }
  for (const key of DEFAULT_FRAME_ORDER) {
    if (!clean.includes(key)) {
      clean.push(key);
    }
  }
  return clean;
}

const DEFAULT_CONFIG = {
  header_jargon: 'Layanan Service AC Profesional & Bergaransi',
  hero_badge_enabled: true,
  hero_badge_text: 'Garansi Resmi 30 Hari • Area Jakarta Selatan & Jabodetabek',
  hero_title: 'AC Dingin Maksimal, Teknisi Datang Tepat Waktu & Tarif Transparan',
  hero_stat_1_value: '30 Hari',
  hero_stat_1_label: 'Garansi Pengerjaan',
  hero_stat_2_value: '4.9 ★',
  hero_stat_2_label: '340+ Ulasan Google',
  hero_stat_3_value: '< 2 Jam',
  hero_stat_3_label: 'Respon Teknisi Siaga',
  theme_color: '#0284c7',
  frame_order: DEFAULT_FRAME_ORDER,
  show_header: true,
  show_hero: true,
  show_services: true,
  show_estimator: true,
  show_booking: true,
  show_portfolio: true,
  show_testimonials: true,
  show_location: true,
  show_footer: true,
  show_social_media: true,
  social_links: buildDefaultSocialLinks('serviceac.id'),
  local_city: 'Jakarta Selatan & Jabodetabek',
  service_areas:
    'Jakarta Selatan, Jakarta Barat, Jakarta Pusat, Tangerang Selatan, Depok, Bekasi',
  business_hours: 'Senin – Minggu: 07.30 – 21.00 WIB (Siaga Darurat 24 Jam)',
  google_maps_embed_url: '',
  google_maps_link: 'https://maps.google.com/?q=Bintaro+Jakarta+Selatan',
  gbp_place_name: 'serviceac — Pusat Service AC Jakarta',
  gbp_profile_url: 'https://www.google.com/maps/search/?api=1&query=service+ac+jakarta+selatan',
  gbp_rating: '4.9',
  gbp_review_count: '340',
  gbp_verified: true,
  ga_measurement_id: '',
  tracking_enabled: true,
  seo_title: 'serviceac — Jasa Service AC Jakarta & Sekitarnya Bergaransi 30 Hari',
  seo_description:
    'Jasa cuci AC, isi freon R32/R410A, bongkar pasang, dan perbaikan AC tidak dingin di Jakarta Selatan & Jabodetabek. Hitung estimasi biaya & booking teknisi sekarang.',
  seo_keywords:
    'service ac jakarta, cuci ac terdekat, isi freon r32, pasang ac split, perbaikan ac tidak dingin, booking teknisi ac',
  hero_image_url: '/assets/serviceac/hero-service.webp',
};

const SERVICEAC_PRESETS = {
  serviceac: {
    company_name: 'serviceac4',
    tagline: 'Jasa Cuci, Isi Freon & Perbaikan AC Bergaransi — Teknisi Datang Tepat Waktu',
    custom_config: {
      header_jargon: 'Layanan Service AC Profesional & Bergaransi',
      theme_color: '#0284c7',
      hero_image_url: '/assets/serviceac/hero-service.webp',
    },
  },
  serviceac1: {
    company_name: 'SejukRumah AC Care',
    tagline: 'Teknisi AC Ramah & Bersih untuk Kenyamanan Keluarga di Rumah',
    custom_config: {
      header_jargon: 'Layanan AC Rumah Tangga & Apartemen',
      hero_badge_text: 'Garansi Resmi 30 Hari • Teknisi Berpengalaman & Rapi',
      hero_title: 'Rumah Sejuk & Sehat dengan Teknisi yang Bersih & Tepat Waktu',
      theme_color: '#d97706',
      hero_image_url: '/assets/serviceac/gal-cuci-rumah.webp',
      gbp_place_name: 'SejukRumah AC Care Official',
    },
  },
  serviceac2: {
    company_name: 'AeroCool Technical Studio',
    tagline: 'Precision HVAC Maintenance, Diagnostics & Commercial Cooling',
    custom_config: {
      header_jargon: 'Commercial & Residential HVAC Engineering',
      hero_badge_text: 'ISO-Grade Diagnostics • Garansi 30 Hari & Faktur Resmi',
      hero_title: 'PRECISION HVAC SERVICE, INSTALLATION & MAINTENANCE.',
      theme_color: '#1d4ed8',
      hero_image_url: '/assets/serviceac/gal-servis-kantor.webp',
      gbp_place_name: 'AeroCool Technical Studio Workshop',
    },
  },
  serviceac3: {
    company_name: 'BursaServiceAC Express',
    tagline: 'Portal Pesan Teknisi AC On-Demand — Cepat, Jelas & Terjamin',
    custom_config: {
      header_jargon: 'Portal Service AC Express & Terjamin',
      hero_badge_text: 'Siaga Harian Jabodetabek • Harga Transparan Sejak Awal',
      hero_title: 'Cari Layanan AC, Cek Tarif Pasti & Pesan Teknisi Seketika',
      theme_color: '#0d9488',
      hero_image_url: '/assets/serviceac/gal-pasang-baru.webp',
      gbp_place_name: 'BursaServiceAC Express Hub',
    },
  },
};

const DEFAULT_SITE_DATA = {
  subdomain: 'serviceac',
  company_name: 'serviceac4',
  address: 'Jl. Kesehatan Raya No. 45, Bintaro, Jakarta Selatan 12330',
  email: 'halo@serviceac.jalintech.com',
  phone: '081234567890',
  tagline: 'Jasa Cuci, Isi Freon & Perbaikan AC Bergaransi — Teknisi Datang Tepat Waktu',
  description:
    'Layanan service AC profesional untuk rumah, apartemen, ruko, dan perkantoran di area Jakarta & sekitarnya. Didukung teknisi bersertifikat, garansi pengerjaan 30 hari, kalkulator estimasi harga transparan, serta booking jadwal online.',
};

function parseBool(val, fallback = true) {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'boolean') return val;
  return String(val).toLowerCase() === 'true' || String(val) === '1';
}

function normalizePhoneDigits(phone = '') {
  const digits = String(phone).replace(/[^0-9]/g, '');
  if (digits.startsWith('62')) return '0' + digits.slice(2);
  return digits;
}

function removeUploadFile(fileUrl) {
  if (!fileUrl || !String(fileUrl).startsWith('/uploads/serviceac/')) return;
  const fullPath = path.resolve(__dirname, '../../uploads/serviceac', path.basename(fileUrl));
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Ignore cleanup failure
    }
  }
}

async function ensureServiceAcSite(rawSubdomain = 'serviceac') {
  const subdomain = String(rawSubdomain || 'serviceac').trim().toLowerCase();
  let site = await ClientWebsite.findOne({
    where: { subdomain },
    include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
  });

  if (!site) {
    const cat =
      (await Category.findOne({ where: { slug: 'professional-services' } })) ||
      (await Category.findOne({ order: [['id', 'ASC']] }));

    const preset = SERVICEAC_PRESETS[subdomain] || SERVICEAC_PRESETS.serviceac;

    site = await ClientWebsite.create({
      category_id: cat ? cat.id : 1,
      ...DEFAULT_SITE_DATA,
      subdomain,
      company_name: preset.company_name,
      tagline: preset.tagline,
      custom_config: {
        ...DEFAULT_CONFIG,
        ...(preset.custom_config || {}),
      },
      is_published: true,
    });

    site = await ClientWebsite.findByPk(site.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
    });
  }

  return site;
}

function parseVisibilityMap(rawVis, fallbackVis = {}) {
  const keys = ['header', ...DEFAULT_FRAME_ORDER, 'footer'];
  const src = rawVis && typeof rawVis === 'object' ? rawVis : {};
  const fb = fallbackVis && typeof fallbackVis === 'object' ? fallbackVis : {};
  const out = {};
  for (const k of keys) {
    if (src[k] !== undefined) out[k] = parseBool(src[k], true);
    else if (fb[k] !== undefined) out[k] = parseBool(fb[k], true);
    else out[k] = true;
  }
  return out;
}

function normalizeFrameConfig(rawFrameConfig, mergedConfig = {}) {
  let parsed = rawFrameConfig;
  if (typeof rawFrameConfig === 'string') {
    try {
      parsed = JSON.parse(rawFrameConfig);
    } catch {
      parsed = null;
    }
  }
  const obj = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  const legacyDesktopVis = {
    header: mergedConfig.show_header !== false,
    hero: mergedConfig.show_hero !== false,
    services: mergedConfig.show_services !== false,
    estimator: mergedConfig.show_estimator !== false,
    booking: mergedConfig.show_booking !== false,
    portfolio: mergedConfig.show_portfolio !== false,
    testimonials: mergedConfig.show_testimonials !== false,
    location: mergedConfig.show_location !== false,
    footer: mergedConfig.show_footer !== false,
  };
  const desktopOrder = parseFrameOrder(obj.desktop?.order || mergedConfig.frame_order, DEFAULT_FRAME_ORDER);
  const desktopVis = parseVisibilityMap(obj.desktop?.visibility, legacyDesktopVis);
  const mobileOrder = parseFrameOrder(obj.mobile?.order || desktopOrder, DEFAULT_FRAME_ORDER);
  const mobileVis = parseVisibilityMap(obj.mobile?.visibility, desktopVis);
  return {
    desktop: { order: desktopOrder, visibility: desktopVis },
    mobile: { order: mobileOrder, visibility: mobileVis },
  };
}

function mergeSitePayload(site) {
  const plain = site.get ? site.get({ plain: true }) : site;
  const preset = SERVICEAC_PRESETS[plain.subdomain] || SERVICEAC_PRESETS.serviceac;
  const merged = {
    ...DEFAULT_CONFIG,
    ...(preset.custom_config || {}),
    ...(plain.custom_config || {}),
  };
  merged.frame_order = parseFrameOrder(merged.frame_order, DEFAULT_FRAME_ORDER);
  merged.frame_config = normalizeFrameConfig(merged.frame_config, merged);
  merged.show_social_media =
    merged.show_social_media !== undefined ? parseBool(merged.show_social_media, true) : true;
  merged.social_links = parseSocialLinks(
    merged.social_links,
    buildDefaultSocialLinks(plain.subdomain || 'serviceac.id')
  );
  return {
    ...plain,
    custom_config: merged,
  };
}

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================
async function getPublicBundle(req, res, next) {
  try {
    const subdomain = String(req.params.subdomain || 'serviceac').trim().toLowerCase();
    const site = await ensureServiceAcSite(subdomain);

    const [services, portfolios, testimonials] = await Promise.all([
      ServiceAcService.findAll({
        where: { is_active: true },
        order: [
          ['sort_order', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      ServiceAcPortfolio.findAll({
        where: { is_published: true },
        order: [
          ['sort_order', 'ASC'],
          ['id', 'DESC'],
        ],
      }),
      ServiceAcTestimonial.findAll({
        where: { is_published: true },
        order: [['id', 'DESC']],
      }),
    ]);

    return ok(res, {
      site: mergeSitePayload(site),
      services,
      portfolios,
      testimonials,
    });
  } catch (err) {
    next(err);
  }
}

async function createPublicRequest(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const payload = req.body;
    const cleanPhone = normalizePhoneDigits(payload.phone);

    // Match or auto-create customer record in CRM
    let customer = await ServiceAcCustomer.findOne({
      where: {
        [Op.or]: [{ phone: payload.phone }, { phone: cleanPhone }],
      },
      transaction: t,
    });

    const isCorporate =
      payload.request_type === 'quotation' && Number(payload.unit_count || 1) >= 4;

    if (!customer) {
      customer = await ServiceAcCustomer.create(
        {
          name: payload.customer_name,
          phone: cleanPhone || payload.phone,
          email: payload.email || null,
          address: payload.address,
          area: payload.area || null,
          customer_type: isCorporate ? 'Bisnis/Kantor' : 'Personal',
          ac_units_count: Number(payload.unit_count || 1),
          total_orders: 1,
          last_service_at: new Date(),
        },
        { transaction: t }
      );
    } else {
      await customer.update(
        {
          name: payload.customer_name,
          email: payload.email || customer.email,
          address: payload.address || customer.address,
          area: payload.area || customer.area,
          ac_units_count: Math.max(
            Number(customer.ac_units_count || 1),
            Number(payload.unit_count || 1)
          ),
          total_orders: Number(customer.total_orders || 0) + 1,
          last_service_at: new Date(),
        },
        { transaction: t }
      );
    }

    const now = new Date();
    const ym = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const rand = Math.floor(1000 + Math.random() * 9000);
    const requestCode = `SAC-${ym}-${rand}`;

    let resolvedServiceName = payload.service_name;
    let resolvedServiceId = payload.service_id || null;
    if (resolvedServiceId) {
      const svc = await ServiceAcService.findByPk(resolvedServiceId, { transaction: t });
      if (svc) {
        resolvedServiceName = svc.name;
      } else {
        resolvedServiceId = null;
      }
    }

    const created = await ServiceAcRequest.create(
      {
        request_code: requestCode,
        request_type: payload.request_type,
        customer_id: customer.id,
        service_id: resolvedServiceId,
        customer_name: payload.customer_name,
        phone: cleanPhone || payload.phone,
        email: payload.email || null,
        address: payload.address,
        area: payload.area || null,
        service_name: resolvedServiceName,
        ac_type: payload.ac_type || 'Split Wall',
        pk_size: payload.pk_size || '1 PK',
        unit_count: Number(payload.unit_count || 1),
        estimated_total: Number(payload.estimated_total || 0),
        preferred_date: payload.preferred_date || null,
        preferred_slot: payload.preferred_slot || null,
        notes: payload.notes || null,
        status: 'Baru',
        conversion_source:
          payload.conversion_source ||
          (payload.request_type === 'quotation' ? 'quotation_form' : 'booking_form'),
      },
      { transaction: t }
    );

    await ServiceAcConversionEvent.create(
      {
        event_name: payload.request_type === 'quotation' ? 'quote_submit' : 'booking_submit',
        source_section: payload.conversion_source || payload.request_type,
        meta_label: `${requestCode} • ${resolvedServiceName}`,
      },
      { transaction: t }
    );

    await t.commit();
    return ok(
      res,
      created,
      payload.request_type === 'quotation'
        ? 'Permintaan penawaran berhasil dikirim!'
        : 'Booking teknisi berhasil dikirim!',
      201
    );
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function trackConversionEvent(req, res, next) {
  try {
    const { event_name, source_section, meta_label } = req.body;
    await ServiceAcConversionEvent.create({
      event_name,
      source_section: source_section || null,
      meta_label: meta_label || null,
    });
    return ok(res, { tracked: true });
  } catch (err) {
    next(err);
  }
}

// ==========================================
// ADMIN OVERVIEW & ANALYTICS
// ==========================================
async function getOverviewAdmin(_req, res, next) {
  try {
    const [
      totalRequests,
      newRequests,
      bookingCount,
      quotationCount,
      completedCount,
      totalCustomers,
      activeServices,
      publishedPortfolios,
      publishedTestimonials,
      estimatedRows,
      eventRows,
      recentRequests,
    ] = await Promise.all([
      ServiceAcRequest.count(),
      ServiceAcRequest.count({ where: { status: 'Baru' } }),
      ServiceAcRequest.count({ where: { request_type: 'booking' } }),
      ServiceAcRequest.count({ where: { request_type: 'quotation' } }),
      ServiceAcRequest.count({ where: { status: 'Selesai' } }),
      ServiceAcCustomer.count(),
      ServiceAcService.count({ where: { is_active: true } }),
      ServiceAcPortfolio.count({ where: { is_published: true } }),
      ServiceAcTestimonial.count({ where: { is_published: true } }),
      ServiceAcRequest.findAll({
        where: { status: { [Op.ne]: 'Dibatalkan' } },
        attributes: [[sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('estimated_total')), 0), 'total']],
        raw: true,
      }),
      ServiceAcConversionEvent.findAll({
        attributes: ['event_name', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        group: ['event_name'],
        raw: true,
      }),
      ServiceAcRequest.findAll({
        order: [['id', 'DESC']],
        limit: 5,
      }),
    ]);

    const conversions = {
      wa_click: 0,
      booking_submit: 0,
      quote_submit: 0,
      estimator_calculate: 0,
      gbp_click: 0,
      phone_click: 0,
    };
    for (const row of eventRows) {
      conversions[row.event_name] = Number(row.count || 0);
    }

    return ok(res, {
      metrics: {
        totalRequests,
        newRequests,
        bookingCount,
        quotationCount,
        completedCount,
        totalEstimatedRevenue: Number(estimatedRows?.[0]?.total || 0),
        totalCustomers,
        activeServices,
        publishedPortfolios,
        publishedTestimonials,
      },
      conversions,
      recentRequests,
    });
  } catch (err) {
    next(err);
  }
}

// ==========================================
// ADMIN SETTINGS (SEO LOKAL, MAPS, GBP, GA4)
// ==========================================
async function getSettingsAdmin(req, res, next) {
  try {
    const subdomain = String(req.query.subdomain || 'serviceac').trim().toLowerCase();
    const site = await ensureServiceAcSite(subdomain);
    return ok(res, mergeSitePayload(site));
  } catch (err) {
    next(err);
  }
}

async function updateSettingsAdmin(req, res, next) {
  try {
    const subdomain = String(req.query.subdomain || req.body.subdomain || 'serviceac')
      .trim()
      .toLowerCase();
    const site = await ensureServiceAcSite(subdomain);
    const body = req.body;

    const currentConfig =
      typeof site.custom_config === 'object' && site.custom_config !== null ? site.custom_config : {};

    const nextConfig = {
      ...DEFAULT_CONFIG,
      ...currentConfig,
      header_jargon: body.header_jargon !== undefined ? body.header_jargon : currentConfig.header_jargon,
      hero_badge_enabled:
        body.hero_badge_enabled !== undefined
          ? parseBool(body.hero_badge_enabled, true)
          : currentConfig.hero_badge_enabled,
      hero_badge_text:
        body.hero_badge_text !== undefined ? body.hero_badge_text : currentConfig.hero_badge_text,
      hero_title: body.hero_title !== undefined ? body.hero_title : currentConfig.hero_title,
      hero_stat_1_value:
        body.hero_stat_1_value !== undefined
          ? body.hero_stat_1_value
          : currentConfig.hero_stat_1_value,
      hero_stat_1_label:
        body.hero_stat_1_label !== undefined
          ? body.hero_stat_1_label
          : currentConfig.hero_stat_1_label,
      hero_stat_2_value:
        body.hero_stat_2_value !== undefined
          ? body.hero_stat_2_value
          : currentConfig.hero_stat_2_value,
      hero_stat_2_label:
        body.hero_stat_2_label !== undefined
          ? body.hero_stat_2_label
          : currentConfig.hero_stat_2_label,
      hero_stat_3_value:
        body.hero_stat_3_value !== undefined
          ? body.hero_stat_3_value
          : currentConfig.hero_stat_3_value,
      hero_stat_3_label:
        body.hero_stat_3_label !== undefined
          ? body.hero_stat_3_label
          : currentConfig.hero_stat_3_label,
      theme_color: body.theme_color !== undefined ? body.theme_color : currentConfig.theme_color,
      frame_order:
        body.frame_order !== undefined
          ? parseFrameOrder(body.frame_order, currentConfig.frame_order)
          : parseFrameOrder(currentConfig.frame_order, DEFAULT_FRAME_ORDER),
      show_header:
        body.show_header !== undefined ? parseBool(body.show_header, true) : currentConfig.show_header,
      show_hero:
        body.show_hero !== undefined ? parseBool(body.show_hero, true) : currentConfig.show_hero,
      show_services:
        body.show_services !== undefined ? parseBool(body.show_services, true) : currentConfig.show_services,
      show_estimator:
        body.show_estimator !== undefined ? parseBool(body.show_estimator, true) : currentConfig.show_estimator,
      show_booking:
        body.show_booking !== undefined ? parseBool(body.show_booking, true) : currentConfig.show_booking,
      show_portfolio:
        body.show_portfolio !== undefined ? parseBool(body.show_portfolio, true) : currentConfig.show_portfolio,
      show_testimonials:
        body.show_testimonials !== undefined
          ? parseBool(body.show_testimonials, true)
          : currentConfig.show_testimonials,
      show_location:
        body.show_location !== undefined ? parseBool(body.show_location, true) : currentConfig.show_location,
      show_footer:
        body.show_footer !== undefined ? parseBool(body.show_footer, true) : currentConfig.show_footer,
      show_social_media:
        body.show_social_media !== undefined
          ? parseBool(body.show_social_media, true)
          : currentConfig.show_social_media !== undefined
            ? parseBool(currentConfig.show_social_media, true)
            : true,
      social_links:
        body.social_links !== undefined
          ? parseSocialLinks(
              body.social_links,
              currentConfig.social_links || buildDefaultSocialLinks(subdomain)
            )
          : parseSocialLinks(currentConfig.social_links, buildDefaultSocialLinks(subdomain)),
      local_city: body.local_city !== undefined ? body.local_city : currentConfig.local_city,
      service_areas: body.service_areas !== undefined ? body.service_areas : currentConfig.service_areas,
      business_hours: body.business_hours !== undefined ? body.business_hours : currentConfig.business_hours,
      google_maps_embed_url:
        body.google_maps_embed_url !== undefined
          ? body.google_maps_embed_url
          : currentConfig.google_maps_embed_url,
      google_maps_link:
        body.google_maps_link !== undefined ? body.google_maps_link : currentConfig.google_maps_link,
      gbp_place_name:
        body.gbp_place_name !== undefined ? body.gbp_place_name : currentConfig.gbp_place_name,
      gbp_profile_url:
        body.gbp_profile_url !== undefined ? body.gbp_profile_url : currentConfig.gbp_profile_url,
      gbp_rating: body.gbp_rating !== undefined ? body.gbp_rating : currentConfig.gbp_rating,
      gbp_review_count:
        body.gbp_review_count !== undefined ? body.gbp_review_count : currentConfig.gbp_review_count,
      gbp_verified:
        body.gbp_verified !== undefined ? parseBool(body.gbp_verified, true) : currentConfig.gbp_verified,
      ga_measurement_id:
        body.ga_measurement_id !== undefined ? body.ga_measurement_id : currentConfig.ga_measurement_id,
      tracking_enabled:
        body.tracking_enabled !== undefined
          ? parseBool(body.tracking_enabled, true)
          : currentConfig.tracking_enabled,
      seo_title: body.seo_title !== undefined ? body.seo_title : currentConfig.seo_title,
      seo_description:
        body.seo_description !== undefined ? body.seo_description : currentConfig.seo_description,
      seo_keywords: body.seo_keywords !== undefined ? body.seo_keywords : currentConfig.seo_keywords,
    };

    const normalizedFrameCfg = normalizeFrameConfig(
      body.frame_config !== undefined ? body.frame_config : currentConfig.frame_config,
      nextConfig
    );
    if (body.frame_config !== undefined) {
      nextConfig.frame_order = normalizedFrameCfg.desktop.order;
      nextConfig.show_header = normalizedFrameCfg.desktop.visibility.header;
      nextConfig.show_hero = normalizedFrameCfg.desktop.visibility.hero;
      nextConfig.show_services = normalizedFrameCfg.desktop.visibility.services;
      nextConfig.show_estimator = normalizedFrameCfg.desktop.visibility.estimator;
      nextConfig.show_booking = normalizedFrameCfg.desktop.visibility.booking;
      nextConfig.show_portfolio = normalizedFrameCfg.desktop.visibility.portfolio;
      nextConfig.show_testimonials = normalizedFrameCfg.desktop.visibility.testimonials;
      nextConfig.show_location = normalizedFrameCfg.desktop.visibility.location;
      nextConfig.show_footer = normalizedFrameCfg.desktop.visibility.footer;
    }
    nextConfig.frame_config = normalizedFrameCfg;

    const updates = {
      company_name: body.company_name || site.company_name,
      address: body.address !== undefined ? body.address : site.address,
      email: body.email !== undefined ? body.email : site.email,
      phone: body.phone !== undefined ? body.phone : site.phone,
      tagline: body.tagline !== undefined ? body.tagline : site.tagline,
      description: body.description !== undefined ? body.description : site.description,
      custom_config: nextConfig,
    };

    if (req.files?.logo?.[0]) {
      removeUploadFile(site.logo_url);
      updates.logo_url = `/uploads/serviceac/${req.files.logo[0].filename}`;
    } else if (body.remove_logo === 'true') {
      removeUploadFile(site.logo_url);
      updates.logo_url = null;
    }

    if (req.files?.hero_image?.[0]) {
      removeUploadFile(currentConfig.hero_image_url);
      nextConfig.hero_image_url = `/uploads/serviceac/${req.files.hero_image[0].filename}`;
    } else if (body.reset_hero_image === 'true') {
      removeUploadFile(currentConfig.hero_image_url);
      nextConfig.hero_image_url = DEFAULT_CONFIG.hero_image_url;
    }

    await site.update(updates);
    return ok(res, mergeSitePayload(site), 'Pengaturan website serviceac berhasil disimpan.');
  } catch (err) {
    next(err);
  }
}

// ==========================================
// SERVICES CRUD
// ==========================================
async function listServicesAdmin(_req, res, next) {
  try {
    const items = await ServiceAcService.findAll({
      order: [
        ['sort_order', 'ASC'],
        ['id', 'ASC'],
      ],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function createService(req, res, next) {
  try {
    const { name, category, short_description, base_price, unit_label, duration_minutes, warranty_days, is_popular, is_active, sort_order, image_url } = req.body;
    if (!name || !String(name).trim()) {
      return fail(res, 'Nama layanan wajib diisi.', 400);
    }
    const baseSlug = slugify(name);
    let slug = baseSlug || `layanan-${Date.now()}`;
    const existingSlug = await ServiceAcService.findOne({ where: { slug } });
    if (existingSlug) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const imgUrl = req.file
      ? `/uploads/serviceac/${req.file.filename}`
      : image_url || '/assets/serviceac/svc-cuci.webp';

    const created = await ServiceAcService.create({
      name: String(name).trim(),
      slug,
      category: category || 'Perawatan',
      short_description: short_description || '',
      base_price: Number(base_price || 75000),
      unit_label: unit_label || '/unit',
      duration_minutes: Number(duration_minutes || 45),
      warranty_days: Number(warranty_days || 30),
      image_url: imgUrl,
      is_popular: parseBool(is_popular, false),
      is_active: parseBool(is_active, true),
      sort_order: Number(sort_order || 0),
    });

    return ok(res, created, 'Layanan AC berhasil ditambahkan.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateService(req, res, next) {
  try {
    const item = await ServiceAcService.findByPk(req.params.id);
    if (!item) return fail(res, 'Layanan tidak ditemukan.', 404);

    const b = req.body;
    let imgUrl = item.image_url;
    if (req.file) {
      removeUploadFile(item.image_url);
      imgUrl = `/uploads/serviceac/${req.file.filename}`;
    } else if (b.image_url) {
      imgUrl = b.image_url;
    }

    await item.update({
      name: b.name !== undefined ? String(b.name).trim() : item.name,
      category: b.category !== undefined ? b.category : item.category,
      short_description: b.short_description !== undefined ? b.short_description : item.short_description,
      base_price: b.base_price !== undefined ? Number(b.base_price) : item.base_price,
      unit_label: b.unit_label !== undefined ? b.unit_label : item.unit_label,
      duration_minutes: b.duration_minutes !== undefined ? Number(b.duration_minutes) : item.duration_minutes,
      warranty_days: b.warranty_days !== undefined ? Number(b.warranty_days) : item.warranty_days,
      image_url: imgUrl,
      is_popular: b.is_popular !== undefined ? parseBool(b.is_popular, item.is_popular) : item.is_popular,
      is_active: b.is_active !== undefined ? parseBool(b.is_active, item.is_active) : item.is_active,
      sort_order: b.sort_order !== undefined ? Number(b.sort_order) : item.sort_order,
    });

    return ok(res, item, 'Layanan AC berhasil diperbarui.');
  } catch (err) {
    next(err);
  }
}

async function deleteService(req, res, next) {
  try {
    const item = await ServiceAcService.findByPk(req.params.id);
    if (!item) return fail(res, 'Layanan tidak ditemukan.', 404);
    removeUploadFile(item.image_url);
    await item.destroy();
    return ok(res, null, 'Layanan berhasil dihapus.');
  } catch (err) {
    next(err);
  }
}

// ==========================================
// PORTFOLIOS CRUD
// ==========================================
async function listPortfoliosAdmin(_req, res, next) {
  try {
    const items = await ServiceAcPortfolio.findAll({
      order: [
        ['sort_order', 'ASC'],
        ['id', 'DESC'],
      ],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function createPortfolio(req, res, next) {
  try {
    const b = req.body;
    if (!b.title || !b.location || !b.service_done) {
      return fail(res, 'Judul proyek, lokasi, dan jenis pengerjaan wajib diisi.', 400);
    }
    const imgUrl = req.file
      ? `/uploads/serviceac/${req.file.filename}`
      : b.image_url || '/assets/serviceac/gal-cuci-rumah.webp';

    const created = await ServiceAcPortfolio.create({
      title: String(b.title).trim(),
      client_type: b.client_type || 'Rumah Tinggal',
      location: String(b.location).trim(),
      service_done: String(b.service_done).trim(),
      summary: b.summary || '',
      image_url: imgUrl,
      completed_date: b.completed_date || 'Desember 2026',
      is_published: parseBool(b.is_published, true),
      sort_order: Number(b.sort_order || 0),
    });

    return ok(res, created, 'Portofolio proyek berhasil ditambahkan.', 201);
  } catch (err) {
    next(err);
  }
}

async function updatePortfolio(req, res, next) {
  try {
    const item = await ServiceAcPortfolio.findByPk(req.params.id);
    if (!item) return fail(res, 'Portofolio tidak ditemukan.', 404);

    const b = req.body;
    let imgUrl = item.image_url;
    if (req.file) {
      removeUploadFile(item.image_url);
      imgUrl = `/uploads/serviceac/${req.file.filename}`;
    } else if (b.image_url) {
      imgUrl = b.image_url;
    }

    await item.update({
      title: b.title !== undefined ? String(b.title).trim() : item.title,
      client_type: b.client_type !== undefined ? b.client_type : item.client_type,
      location: b.location !== undefined ? b.location : item.location,
      service_done: b.service_done !== undefined ? b.service_done : item.service_done,
      summary: b.summary !== undefined ? b.summary : item.summary,
      image_url: imgUrl,
      completed_date: b.completed_date !== undefined ? b.completed_date : item.completed_date,
      is_published: b.is_published !== undefined ? parseBool(b.is_published, item.is_published) : item.is_published,
      sort_order: b.sort_order !== undefined ? Number(b.sort_order) : item.sort_order,
    });

    return ok(res, item, 'Portofolio proyek berhasil diperbarui.');
  } catch (err) {
    next(err);
  }
}

async function deletePortfolio(req, res, next) {
  try {
    const item = await ServiceAcPortfolio.findByPk(req.params.id);
    if (!item) return fail(res, 'Portofolio tidak ditemukan.', 404);
    removeUploadFile(item.image_url);
    await item.destroy();
    return ok(res, null, 'Portofolio berhasil dihapus.');
  } catch (err) {
    next(err);
  }
}

// ==========================================
// TESTIMONIALS CRUD
// ==========================================
async function listTestimonialsAdmin(_req, res, next) {
  try {
    const items = await ServiceAcTestimonial.findAll({ order: [['id', 'DESC']] });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function createTestimonial(req, res, next) {
  try {
    const created = await ServiceAcTestimonial.create({
      ...req.body,
      rating: Math.min(5, Math.max(1, Number(req.body.rating || 5))),
      is_published: parseBool(req.body.is_published, true),
    });
    return ok(res, created, 'Testimoni berhasil ditambahkan.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateTestimonial(req, res, next) {
  try {
    const item = await ServiceAcTestimonial.findByPk(req.params.id);
    if (!item) return fail(res, 'Testimoni tidak ditemukan.', 404);
    await item.update({
      ...req.body,
      rating: req.body.rating !== undefined ? Math.min(5, Math.max(1, Number(req.body.rating))) : item.rating,
      is_published:
        req.body.is_published !== undefined ? parseBool(req.body.is_published, item.is_published) : item.is_published,
    });
    return ok(res, item, 'Testimoni berhasil diperbarui.');
  } catch (err) {
    next(err);
  }
}

async function deleteTestimonial(req, res, next) {
  try {
    const item = await ServiceAcTestimonial.findByPk(req.params.id);
    if (!item) return fail(res, 'Testimoni tidak ditemukan.', 404);
    await item.destroy();
    return ok(res, null, 'Testimoni berhasil dihapus.');
  } catch (err) {
    next(err);
  }
}

// ==========================================
// CUSTOMERS CRM CRUD
// ==========================================
async function listCustomersAdmin(req, res, next) {
  try {
    const { search = '', customer_type = '' } = req.query;
    const where = {};
    if (customer_type) where.customer_type = customer_type;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { area: { [Op.like]: `%${search}%` } },
        { address: { [Op.like]: `%${search}%` } },
      ];
    }
    const items = await ServiceAcCustomer.findAll({
      where,
      order: [['id', 'DESC']],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function createCustomer(req, res, next) {
  try {
    const created = await ServiceAcCustomer.create({
      ...req.body,
      phone: normalizePhoneDigits(req.body.phone) || req.body.phone,
      ac_units_count: Number(req.body.ac_units_count || 1),
    });
    return ok(res, created, 'Data pelanggan berhasil ditambahkan.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateCustomer(req, res, next) {
  try {
    const item = await ServiceAcCustomer.findByPk(req.params.id);
    if (!item) return fail(res, 'Pelanggan tidak ditemukan.', 404);
    await item.update({
      ...req.body,
      phone: req.body.phone ? normalizePhoneDigits(req.body.phone) || req.body.phone : item.phone,
      ac_units_count:
        req.body.ac_units_count !== undefined ? Number(req.body.ac_units_count) : item.ac_units_count,
    });
    return ok(res, item, 'Data pelanggan berhasil diperbarui.');
  } catch (err) {
    next(err);
  }
}

async function deleteCustomer(req, res, next) {
  try {
    const item = await ServiceAcCustomer.findByPk(req.params.id);
    if (!item) return fail(res, 'Pelanggan tidak ditemukan.', 404);
    await item.destroy();
    return ok(res, null, 'Pelanggan berhasil dihapus.');
  } catch (err) {
    next(err);
  }
}

// ==========================================
// SERVICE REQUESTS & REPORT
// ==========================================
function buildRequestFilter(query = {}) {
  const where = {};
  if (query.request_type) where.request_type = query.request_type;
  if (query.status) where.status = query.status;
  if (query.search) {
    where[Op.or] = [
      { request_code: { [Op.like]: `%${query.search}%` } },
      { customer_name: { [Op.like]: `%${query.search}%` } },
      { phone: { [Op.like]: `%${query.search}%` } },
      { service_name: { [Op.like]: `%${query.search}%` } },
      { area: { [Op.like]: `%${query.search}%` } },
    ];
  }
  if (query.date_from || query.date_to) {
    where.created_at = {};
    if (query.date_from) where.created_at[Op.gte] = new Date(`${query.date_from}T00:00:00`);
    if (query.date_to) where.created_at[Op.lte] = new Date(`${query.date_to}T23:59:59`);
  }
  return where;
}

async function listRequestsAdmin(req, res, next) {
  try {
    const where = buildRequestFilter(req.query);
    const items = await ServiceAcRequest.findAll({
      where,
      order: [['id', 'DESC']],
    });

    const summary = items.reduce(
      (acc, r) => {
        acc.total += 1;
        if (r.request_type === 'booking') acc.bookings += 1;
        if (r.request_type === 'quotation') acc.quotations += 1;
        if (r.status === 'Selesai') acc.completed += 1;
        if (r.status !== 'Dibatalkan') acc.estimatedTotal += Number(r.estimated_total || 0);
        return acc;
      },
      { total: 0, bookings: 0, quotations: 0, completed: 0, estimatedTotal: 0 }
    );

    return ok(res, { items, summary });
  } catch (err) {
    next(err);
  }
}

async function updateRequestAdmin(req, res, next) {
  try {
    const item = await ServiceAcRequest.findByPk(req.params.id);
    if (!item) return fail(res, 'Permintaan layanan tidak ditemukan.', 404);

    const b = req.body;
    await item.update({
      status: b.status !== undefined ? b.status : item.status,
      assigned_technician:
        b.assigned_technician !== undefined ? b.assigned_technician : item.assigned_technician,
      preferred_date: b.preferred_date !== undefined ? b.preferred_date : item.preferred_date,
      preferred_slot: b.preferred_slot !== undefined ? b.preferred_slot : item.preferred_slot,
      notes: b.notes !== undefined ? b.notes : item.notes,
      estimated_total: b.estimated_total !== undefined ? Number(b.estimated_total) : item.estimated_total,
    });

    return ok(res, item, 'Status permintaan layanan diperbarui.');
  } catch (err) {
    next(err);
  }
}

async function deleteRequestAdmin(req, res, next) {
  try {
    const item = await ServiceAcRequest.findByPk(req.params.id);
    if (!item) return fail(res, 'Permintaan layanan tidak ditemukan.', 404);
    await item.destroy();
    return ok(res, null, 'Permintaan layanan dihapus.');
  } catch (err) {
    next(err);
  }
}

function escapeCsv(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

async function exportRequestsCsv(req, res, next) {
  try {
    const where = buildRequestFilter(req.query);
    const items = await ServiceAcRequest.findAll({
      where,
      order: [['id', 'DESC']],
    });

    const headers = [
      'Kode',
      'Jenis',
      'Tanggal Masuk',
      'Pelanggan',
      'WhatsApp',
      'Email',
      'Area',
      'Alamat',
      'Layanan',
      'Tipe AC',
      'PK',
      'Jumlah Unit',
      'Estimasi (Rp)',
      'Jadwal',
      'Teknisi',
      'Status',
      'Catatan',
    ];

    const rows = items.map((r) => [
      r.request_code,
      r.request_type === 'quotation' ? 'Penawaran' : 'Booking Teknisi',
      r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : '',
      r.customer_name,
      r.phone,
      r.email || '',
      r.area || '',
      r.address,
      r.service_name,
      r.ac_type,
      r.pk_size,
      r.unit_count,
      r.estimated_total,
      `${r.preferred_date || ''} ${r.preferred_slot || ''}`.trim(),
      r.assigned_technician || '',
      r.status,
      r.notes || '',
    ]);

    const csv = '\uFEFF' + [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="laporan-permintaan-serviceac.csv"');
    return res.send(csv);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPublicBundle,
  createPublicRequest,
  trackConversionEvent,
  getOverviewAdmin,
  getSettingsAdmin,
  updateSettingsAdmin,
  listServicesAdmin,
  createService,
  updateService,
  deleteService,
  listPortfoliosAdmin,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
  listTestimonialsAdmin,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  listCustomersAdmin,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  listRequestsAdmin,
  updateRequestAdmin,
  deleteRequestAdmin,
  exportRequestsCsv,
};
