const fs = require('fs');
const path = require('path');
const { Op, fn, col, where: sequelizeWhere } = require('sequelize');
const { ClientWebsite, Category, CarBrand, CarModel, CarListing } = require('../models');
const { ok, fail } = require('../utils/apiResponse');
const { buildDefaultSocialLinks, parseSocialLinks } = require('../utils/socialMedia');

const SHOWROOM_FRAME_ORDER = ['hero', 'catalog', 'credit', 'location'];

function parseShowroomFrameOrder(val, fallback = SHOWROOM_FRAME_ORDER) {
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
    if (SHOWROOM_FRAME_ORDER.includes(key) && !clean.includes(key)) {
      clean.push(key);
    }
  }
  const baseFallback = Array.isArray(fallback) ? fallback : SHOWROOM_FRAME_ORDER;
  for (const key of baseFallback) {
    if (SHOWROOM_FRAME_ORDER.includes(key) && !clean.includes(key)) {
      clean.push(key);
    }
  }
  for (const key of SHOWROOM_FRAME_ORDER) {
    if (!clean.includes(key)) clean.push(key);
  }
  return clean;
}

function parseShowroomVisibilityMap(rawVis, fallbackVis = {}) {
  const keys = ['header', ...SHOWROOM_FRAME_ORDER, 'footer'];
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

function normalizeShowroomFrameConfig(rawFrameConfig, fallbackConfig = null) {
  let parsed = rawFrameConfig;
  if (typeof rawFrameConfig === 'string') {
    try {
      parsed = JSON.parse(rawFrameConfig);
    } catch {
      parsed = null;
    }
  }
  const obj = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  const fb = fallbackConfig && typeof fallbackConfig === 'object' ? fallbackConfig : {};
  const desktopOrder = parseShowroomFrameOrder(obj.desktop?.order || fb.desktop?.order, SHOWROOM_FRAME_ORDER);
  const desktopVis = parseShowroomVisibilityMap(obj.desktop?.visibility, fb.desktop?.visibility);
  const mobileOrder = parseShowroomFrameOrder(obj.mobile?.order || fb.mobile?.order || desktopOrder, SHOWROOM_FRAME_ORDER);
  const mobileVis = parseShowroomVisibilityMap(obj.mobile?.visibility, fb.mobile?.visibility || desktopVis);
  return {
    desktop: { order: desktopOrder, visibility: desktopVis },
    mobile: { order: mobileOrder, visibility: mobileVis },
  };
}

const DEFAULT_SHOWROOM_CONFIG = {
  header_jargon: 'Used Car Showroom • Multi-Brand Pilihan',
  hero_badge: 'Inspeksi 160 Titik • Bebas Tabrak & Banjir',
  hero_title: 'Showroom Mobil Bekas Pilihan Multi-Merek Terpercaya',
  business_hours: 'Buka Setiap Hari: 09.00 – 18.00 WIB',
  maps_embed_url: '',
  hero_image_url: '/assets/carshowroom/hero-showroom.jpg',
  stat_1_title: '160 Titik',
  stat_1_label: 'Lulus Uji Inspeksi',
  stat_2_title: 'Multi-Merek',
  stat_2_label: 'Toyota, Suzuki, BMW & lainnya',
  stat_3_title: 'DP Ringan',
  stat_3_label: 'Proses Kredit Cepat',
  show_social_media: true,
  social_links: buildDefaultSocialLinks('carshowroom.id'),
};

const SHOWROOM_PRESETS = {
  carshowroom: {
    company_name: 'carshowroom4',
    tagline: 'Showroom Mobil Bekas Berkualitas — Pilihan Multi-Merek Bergaransi',
    description:
      'Pilihan lengkap mobil bekas berkualitas dari berbagai merek favorit seperti Toyota, Suzuki, Mitsubishi, Honda, Mazda, BMW, Mercedes-Benz, hingga Volkswagen. Lulus inspeksi 160 titik, bebas tabrak & banjir, surat resmi terjamin.',
    custom_config: DEFAULT_SHOWROOM_CONFIG,
  },
  carshowroom1: {
    company_name: 'Garasi Santai Mobil',
    tagline: 'Beli Mobil Bekas Berkualitas Nggak Pakai Ribet',
    description:
      'Showroom bernuansa santai dan transparan untuk mencari mobil keluarga maupun harian pilihan. Boleh cek unit sepuasnya, ngobrol santai soal harga, dan dibantu kredit sampai beres.',
    custom_config: {
      ...DEFAULT_SHOWROOM_CONFIG,
      header_jargon: 'Garasi Mobil Pilihan',
      hero_badge: 'Cek Sepuasnya • Transparan Tanpa Ribet',
      hero_title: 'Cari Mobil Bekas Idaman dengan Santai & Transparan',
      hero_image_url: '/assets/carshowroom/mazda-cx5.jpg',
      stat_1_title: 'Anti Ribet',
      stat_1_label: 'Tanya & Nego Santai',
    },
  },
  carshowroom2: {
    company_name: 'NexDrive Auto Studio',
    tagline: 'Curated Used Car Gallery & Inspection Studio',
    description:
      'Kurasi mobil bekas dengan pendekatan studio modern: histori servis terverifikasi, laporan kondisi objektif, estimasi pembiayaan presisi, dan konsultasi cepat melalui WhatsApp.',
    custom_config: {
      ...DEFAULT_SHOWROOM_CONFIG,
      header_jargon: 'Curated Auto Studio',
      hero_badge: 'Verified History • Studio Inspection Grade',
      hero_title: 'Kurasi Mobil Bekas dengan Standar Studio Modern',
      hero_image_url: '/assets/carshowroom/bmw-320i.jpg',
      stat_2_title: '100% Teruji',
      stat_2_label: 'Riwayat & Dokumen Resmi',
    },
  },
  carshowroom3: {
    company_name: 'Bursa Mobil Nusantara',
    tagline: 'Pusat Jual Beli Mobil Bekas Terpercaya & Lengkap',
    description:
      'Bursa mobil bekas umum untuk kebutuhan keluarga dan operasional usaha. Tersedia beragam merek populer dengan perbandingan simulasi cicilan lengkap dan lokasi mudah diakses.',
    custom_config: {
      ...DEFAULT_SHOWROOM_CONFIG,
      header_jargon: 'Bursa Mobil Terpercaya',
      hero_badge: 'Stok Lengkap • Cash & Kredit Mudah',
      hero_title: 'Bursa Mobil Bekas Terpercaya untuk Keluarga & Bisnis',
      hero_image_url: '/assets/carshowroom/innova-zenix.jpg',
      stat_3_title: 'Tenor 1–5 Thn',
      stat_3_label: 'Perbandingan Cicilan Jelas',
    },
  },
};

const DEFAULT_SITE_DATA = {
  subdomain: 'carshowroom',
  company_name: 'carshowroom4',
  address: 'Jl. Sultan Iskandar Muda No. 88, Arteri Pondok Indah, Jakarta Selatan 12240',
  email: 'sales@carshowroom.jalintech.com',
  phone: '081234567890',
  tagline: 'Showroom Mobil Bekas Berkualitas — Pilihan Multi-Merek Bergaransi',
  description:
    'Pilihan lengkap mobil bekas berkualitas dari berbagai merek favorit seperti Toyota, Suzuki, Mitsubishi, Honda, Mazda, BMW, Mercedes-Benz, hingga Volkswagen. Lulus inspeksi 160 titik, bebas tabrak & banjir, surat resmi terjamin.',
};

function parseBool(val, fallback = true) {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'boolean') return val;
  return String(val).toLowerCase() === 'true' || String(val) === '1';
}

function parseHighlights(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.map((v) => String(v).trim()).filter(Boolean) : [];
      } catch {
        // fall through to newline split
      }
    }
    return trimmed
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function removeShowroomUpload(fileUrl) {
  if (!fileUrl || !fileUrl.startsWith('/uploads/showroom/')) return;
  const fullPath = path.resolve(__dirname, '../../uploads/showroom', path.basename(fileUrl));
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Ignore cleanup failure
    }
  }
}

async function ensureShowroomSite(rawSubdomain = 'carshowroom') {
  const subdomain = String(rawSubdomain || 'carshowroom').trim().toLowerCase();
  let site = await ClientWebsite.findOne({
    where: { subdomain },
    include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
  });

  if (!site) {
    const autoCat =
      (await Category.findOne({ where: { slug: 'automotive-motorcycle-dealer' } })) ||
      (await Category.findOne({ order: [['id', 'ASC']] }));

    const preset = SHOWROOM_PRESETS[subdomain] || SHOWROOM_PRESETS.carshowroom;

    site = await ClientWebsite.create({
      category_id: autoCat ? autoCat.id : 1,
      ...DEFAULT_SITE_DATA,
      subdomain,
      company_name: preset.company_name,
      tagline: preset.tagline,
      description: preset.description,
      custom_config: preset.custom_config,
      is_published: true,
    });

    site = await ClientWebsite.findByPk(site.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
    });
  }

  return site;
}

function mergeSitePayload(site) {
  const plain = site.get ? site.get({ plain: true }) : site;
  const preset = SHOWROOM_PRESETS[plain.subdomain] || SHOWROOM_PRESETS.carshowroom;
  const merged = {
    ...DEFAULT_SHOWROOM_CONFIG,
    ...(preset.custom_config || {}),
    ...(plain.custom_config || {}),
  };
  merged.show_social_media =
    merged.show_social_media !== undefined ? parseBool(merged.show_social_media, true) : true;
  merged.social_links = parseSocialLinks(
    merged.social_links,
    buildDefaultSocialLinks(plain.subdomain || 'carshowroom.id')
  );
  merged.frame_config = normalizeShowroomFrameConfig(merged.frame_config);
  return {
    ...plain,
    custom_config: merged,
  };
}

// ==========================================
// PUBLIC SHOWROOM BUNDLE
// ==========================================
async function getPublicShowroom(req, res, next) {
  try {
    const subdomain = String(req.params.subdomain || 'carshowroom').trim().toLowerCase();
    let site = await ClientWebsite.findOne({
      where: { subdomain, is_published: true },
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
    });

    if (!site && (subdomain === 'carshowroom' || Boolean(SHOWROOM_PRESETS[subdomain]))) {
      site = await ensureShowroomSite(subdomain);
    }

    if (!site) {
      return fail(res, 'Showroom website not found or unpublished', 404);
    }

    const [brands, listings] = await Promise.all([
      CarBrand.findAll({
        where: { is_active: true },
        include: [
          {
            model: CarModel,
            as: 'models',
            where: { is_active: true },
            required: false,
          },
        ],
        order: [
          ['sort_order', 'ASC'],
          ['name', 'ASC'],
          [{ model: CarModel, as: 'models' }, 'name', 'ASC'],
        ],
      }),
      CarListing.findAll({
        where: { is_published: true },
        include: [
          { model: CarBrand, as: 'brand', attributes: ['id', 'name'] },
          { model: CarModel, as: 'model', attributes: ['id', 'name', 'body_type'] },
        ],
        order: [
          ['sort_order', 'ASC'],
          ['year', 'DESC'],
          ['created_at', 'DESC'],
        ],
      }),
    ]);

    return ok(res, {
      site: mergeSitePayload(site),
      brands,
      listings,
    });
  } catch (err) {
    next(err);
  }
}

// ==========================================
// ADMIN: SHOWROOM SETTINGS & BRANDING
// ==========================================
async function getSettingsAdmin(req, res, next) {
  try {
    const subdomain = String(req.query.subdomain || 'carshowroom').trim().toLowerCase();
    const site = await ensureShowroomSite(subdomain);
    return ok(res, mergeSitePayload(site));
  } catch (err) {
    next(err);
  }
}

async function updateSettingsAdmin(req, res, next) {
  try {
    const body = req.body || {};
    const subdomain = String(req.query.subdomain || body.subdomain || 'carshowroom')
      .trim()
      .toLowerCase();
    const site = await ensureShowroomSite(subdomain);
    const files = req.files || {};
    const logoFile = files.logo?.[0] || null;
    const heroFile = files.hero_image?.[0] || null;

    let nextLogoUrl = site.logo_url;
    if (logoFile) {
      removeShowroomUpload(site.logo_url);
      nextLogoUrl = `/uploads/showroom/${logoFile.filename}`;
    } else if (parseBool(body.remove_logo, false)) {
      removeShowroomUpload(site.logo_url);
      nextLogoUrl = null;
    }

    const prevConfig = { ...DEFAULT_SHOWROOM_CONFIG, ...(site.custom_config || {}) };
    let nextHeroImageUrl = prevConfig.hero_image_url;
    if (heroFile) {
      removeShowroomUpload(prevConfig.hero_image_url);
      nextHeroImageUrl = `/uploads/showroom/${heroFile.filename}`;
    } else if (parseBool(body.reset_hero_image, false)) {
      removeShowroomUpload(prevConfig.hero_image_url);
      nextHeroImageUrl = DEFAULT_SHOWROOM_CONFIG.hero_image_url;
    } else if (body.hero_image_url !== undefined && String(body.hero_image_url).trim()) {
      nextHeroImageUrl = String(body.hero_image_url).trim();
    }

    const nextConfig = {
      header_jargon:
        body.header_jargon !== undefined
          ? String(body.header_jargon).trim() || DEFAULT_SHOWROOM_CONFIG.header_jargon
          : prevConfig.header_jargon,
      hero_badge:
        body.hero_badge !== undefined
          ? String(body.hero_badge).trim() || DEFAULT_SHOWROOM_CONFIG.hero_badge
          : prevConfig.hero_badge,
      hero_title:
        body.hero_title !== undefined
          ? String(body.hero_title).trim() || DEFAULT_SHOWROOM_CONFIG.hero_title
          : prevConfig.hero_title,
      business_hours:
        body.business_hours !== undefined
          ? String(body.business_hours).trim() || DEFAULT_SHOWROOM_CONFIG.business_hours
          : prevConfig.business_hours,
      maps_embed_url:
        body.maps_embed_url !== undefined
          ? String(body.maps_embed_url).trim()
          : prevConfig.maps_embed_url,
      hero_image_url: nextHeroImageUrl,
      stat_1_title:
        body.stat_1_title !== undefined ? String(body.stat_1_title).trim() : prevConfig.stat_1_title,
      stat_1_label:
        body.stat_1_label !== undefined ? String(body.stat_1_label).trim() : prevConfig.stat_1_label,
      stat_2_title:
        body.stat_2_title !== undefined ? String(body.stat_2_title).trim() : prevConfig.stat_2_title,
      stat_2_label:
        body.stat_2_label !== undefined ? String(body.stat_2_label).trim() : prevConfig.stat_2_label,
      stat_3_title:
        body.stat_3_title !== undefined ? String(body.stat_3_title).trim() : prevConfig.stat_3_title,
      stat_3_label:
        body.stat_3_label !== undefined ? String(body.stat_3_label).trim() : prevConfig.stat_3_label,
      show_social_media:
        body.show_social_media !== undefined
          ? parseBool(body.show_social_media, true)
          : prevConfig.show_social_media !== undefined
            ? parseBool(prevConfig.show_social_media, true)
            : true,
      social_links:
        body.social_links !== undefined
          ? parseSocialLinks(
              body.social_links,
              prevConfig.social_links || buildDefaultSocialLinks(subdomain)
            )
          : parseSocialLinks(prevConfig.social_links, buildDefaultSocialLinks(subdomain)),
      frame_config:
        body.frame_config !== undefined
          ? normalizeShowroomFrameConfig(body.frame_config, prevConfig.frame_config)
          : normalizeShowroomFrameConfig(prevConfig.frame_config),
    };

    const companyName =
      body.company_name !== undefined ? String(body.company_name).trim() : site.company_name;
    const address = body.address !== undefined ? String(body.address).trim() : site.address;
    const phone = body.phone !== undefined ? String(body.phone).trim() : site.phone;

    if (!companyName || companyName.length < 2) {
      return fail(res, 'Nama showroom wajib diisi (minimal 2 karakter)', 400);
    }
    if (!address || address.length < 3) {
      return fail(res, 'Alamat showroom wajib diisi', 400);
    }
    if (!phone || phone.length < 6) {
      return fail(res, 'Nomor WhatsApp / Telepon wajib diisi (minimal 6 karakter)', 400);
    }

    await site.update({
      company_name: companyName,
      address,
      phone,
      email: body.email !== undefined ? String(body.email).trim() || null : site.email,
      tagline: body.tagline !== undefined ? String(body.tagline).trim() || null : site.tagline,
      description:
        body.description !== undefined ? String(body.description).trim() || null : site.description,
      logo_url: nextLogoUrl,
      custom_config: nextConfig,
      is_published:
        body.is_published !== undefined ? parseBool(body.is_published, true) : site.is_published,
    });

    const refreshed = await ensureShowroomSite(subdomain);
    return ok(res, mergeSitePayload(refreshed), 'Pengaturan showroom berhasil disimpan');
  } catch (err) {
    next(err);
  }
}

// ==========================================
// ADMIN: CAR BRANDS & MODELS CRUD
// ==========================================
async function listBrandsAdmin(_req, res, next) {
  try {
    const brands = await CarBrand.findAll({
      include: [
        { model: CarModel, as: 'models', separate: true, order: [['name', 'ASC']] },
      ],
      order: [
        ['sort_order', 'ASC'],
        ['name', 'ASC'],
      ],
    });
    return ok(res, brands);
  } catch (err) {
    next(err);
  }
}

async function createBrand(req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    if (name.length < 2) {
      return fail(res, 'Nama merek minimal 2 karakter', 400);
    }

    const existing = await CarBrand.findOne({
      where: sequelizeWhere(fn('LOWER', col('name')), name.toLowerCase()),
    });
    if (existing) {
      return fail(res, `Merek "${existing.name}" sudah terdaftar (tidak boleh duplikat)`, 409);
    }

    const brand = await CarBrand.create({
      name,
      is_active: parseBool(req.body.is_active, true),
      sort_order: Number(req.body.sort_order || 0),
    });

    const full = await CarBrand.findByPk(brand.id, {
      include: [{ model: CarModel, as: 'models' }],
    });
    return ok(res, full, 'Merek mobil berhasil ditambahkan', 201);
  } catch (err) {
    next(err);
  }
}

async function updateBrand(req, res, next) {
  try {
    const brand = await CarBrand.findByPk(req.params.id);
    if (!brand) return fail(res, 'Merek tidak ditemukan', 404);

    const name = req.body.name !== undefined ? String(req.body.name).trim() : brand.name;
    if (name.length < 2) return fail(res, 'Nama merek minimal 2 karakter', 400);

    const duplicate = await CarBrand.findOne({
      where: {
        [Op.and]: [
          sequelizeWhere(fn('LOWER', col('name')), name.toLowerCase()),
          { id: { [Op.ne]: brand.id } },
        ],
      },
    });
    if (duplicate) {
      return fail(res, `Merek "${duplicate.name}" sudah terdaftar (tidak boleh duplikat)`, 409);
    }

    await brand.update({
      name,
      is_active:
        req.body.is_active !== undefined ? parseBool(req.body.is_active, brand.is_active) : brand.is_active,
      sort_order:
        req.body.sort_order !== undefined ? Number(req.body.sort_order) : brand.sort_order,
    });

    const full = await CarBrand.findByPk(brand.id, {
      include: [{ model: CarModel, as: 'models' }],
    });
    return ok(res, full, 'Merek mobil berhasil diperbarui');
  } catch (err) {
    next(err);
  }
}

async function deleteBrand(req, res, next) {
  try {
    const brand = await CarBrand.findByPk(req.params.id);
    if (!brand) return fail(res, 'Merek tidak ditemukan', 404);

    const usedCount = await CarListing.count({ where: { car_brand_id: brand.id } });
    if (usedCount > 0) {
      return fail(
        res,
        `Merek "${brand.name}" masih digunakan oleh ${usedCount} unit mobil showroom. Hapus unitnya terlebih dahulu.`,
        400
      );
    }

    await brand.destroy();
    return ok(res, { id: brand.id }, 'Merek mobil berhasil dihapus');
  } catch (err) {
    next(err);
  }
}

async function createModel(req, res, next) {
  try {
    const carBrandId = Number(req.body.car_brand_id);
    const name = String(req.body.name || '').trim();
    const bodyType = String(req.body.body_type || 'SUV').trim();

    if (!carBrandId || Number.isNaN(carBrandId)) {
      return fail(res, 'Merek mobil wajib dipilih', 400);
    }
    const brand = await CarBrand.findByPk(carBrandId);
    if (!brand) return fail(res, 'Merek mobil tidak ditemukan', 404);
    if (name.length < 1) return fail(res, 'Nama tipe/model mobil wajib diisi', 400);

    const existing = await CarModel.findOne({
      where: { car_brand_id: carBrandId, name },
    });
    if (existing) {
      return fail(res, `Tipe "${name}" pada merek ${brand.name} sudah ada`, 409);
    }

    const model = await CarModel.create({
      car_brand_id: carBrandId,
      name,
      body_type: bodyType || 'SUV',
      is_active: parseBool(req.body.is_active, true),
    });
    return ok(res, model, 'Tipe/model mobil berhasil ditambahkan', 201);
  } catch (err) {
    next(err);
  }
}

async function updateModel(req, res, next) {
  try {
    const model = await CarModel.findByPk(req.params.id);
    if (!model) return fail(res, 'Tipe/model tidak ditemukan', 404);

    const carBrandId =
      req.body.car_brand_id !== undefined ? Number(req.body.car_brand_id) : model.car_brand_id;
    const name = req.body.name !== undefined ? String(req.body.name).trim() : model.name;
    const bodyType =
      req.body.body_type !== undefined ? String(req.body.body_type).trim() : model.body_type;

    if (!name) return fail(res, 'Nama tipe/model mobil wajib diisi', 400);

    const duplicate = await CarModel.findOne({
      where: { car_brand_id: carBrandId, name, id: { [Op.ne]: model.id } },
    });
    if (duplicate) return fail(res, `Tipe "${name}" sudah ada pada merek ini`, 409);

    await model.update({
      car_brand_id: carBrandId,
      name,
      body_type: bodyType || model.body_type,
      is_active:
        req.body.is_active !== undefined ? parseBool(req.body.is_active, model.is_active) : model.is_active,
    });
    return ok(res, model, 'Tipe/model mobil berhasil diperbarui');
  } catch (err) {
    next(err);
  }
}

async function deleteModel(req, res, next) {
  try {
    const model = await CarModel.findByPk(req.params.id);
    if (!model) return fail(res, 'Tipe/model tidak ditemukan', 404);

    const usedCount = await CarListing.count({ where: { car_model_id: model.id } });
    if (usedCount > 0) {
      return fail(
        res,
        `Tipe "${model.name}" masih digunakan oleh ${usedCount} unit mobil showroom. Hapus unitnya terlebih dahulu.`,
        400
      );
    }

    await model.destroy();
    return ok(res, { id: model.id }, 'Tipe/model mobil berhasil dihapus');
  } catch (err) {
    next(err);
  }
}

// ==========================================
// ADMIN: CAR LISTINGS CRUD
// ==========================================
const listingIncludes = [
  { model: CarBrand, as: 'brand', attributes: ['id', 'name'] },
  { model: CarModel, as: 'model', attributes: ['id', 'name', 'body_type'] },
];

async function listListingsAdmin(req, res, next) {
  try {
    const where = {};
    if (req.query.brand_id && req.query.brand_id !== 'all') {
      where.car_brand_id = Number(req.query.brand_id);
    }
    if (req.query.search) {
      const q = `%${String(req.query.search).trim()}%`;
      where[Op.or] = [
        { title: { [Op.like]: q } },
        { color: { [Op.like]: q } },
        { engine: { [Op.like]: q } },
      ];
    }

    const items = await CarListing.findAll({
      where,
      include: listingIncludes,
      order: [
        ['sort_order', 'ASC'],
        ['created_at', 'DESC'],
      ],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function createListing(req, res, next) {
  const uploadedUrl = req.file ? `/uploads/showroom/${req.file.filename}` : null;
  try {
    const carBrandId = Number(req.body.car_brand_id);
    const carModelId = Number(req.body.car_model_id);
    const title = String(req.body.title || '').trim();
    const year = Number(req.body.year);
    const price = Number(req.body.price);
    const mileage = String(req.body.mileage || '').trim();
    const engine = String(req.body.engine || '').trim();

    if (!carBrandId || !carModelId) {
      if (uploadedUrl) removeShowroomUpload(uploadedUrl);
      return fail(res, 'Merek dan tipe mobil wajib dipilih', 400);
    }

    const [brand, model] = await Promise.all([
      CarBrand.findByPk(carBrandId),
      CarModel.findByPk(carModelId),
    ]);
    if (!brand || !model || model.car_brand_id !== brand.id) {
      if (uploadedUrl) removeShowroomUpload(uploadedUrl);
      return fail(res, 'Kombinasi merek dan tipe mobil tidak valid', 400);
    }
    if (!title || Number.isNaN(year) || year < 1980 || Number.isNaN(price) || price <= 0) {
      if (uploadedUrl) removeShowroomUpload(uploadedUrl);
      return fail(res, 'Judul unit, tahun, dan harga mobil wajib diisi dengan benar', 400);
    }
    if (!mileage || !engine) {
      if (uploadedUrl) removeShowroomUpload(uploadedUrl);
      return fail(res, 'Kilometer dan kapasitas mesin wajib diisi', 400);
    }

    const imageUrl =
      uploadedUrl ||
      (req.body.image_url ? String(req.body.image_url).trim() : '/assets/carshowroom/hero-showroom.jpg');

    const created = await CarListing.create({
      car_brand_id: brand.id,
      car_model_id: model.id,
      title,
      year,
      price,
      mileage,
      transmission: String(req.body.transmission || 'Automatic').trim(),
      transmission_detail: req.body.transmission_detail
        ? String(req.body.transmission_detail).trim()
        : null,
      engine,
      fuel: String(req.body.fuel || 'Bensin').trim(),
      color: req.body.color ? String(req.body.color).trim() : null,
      tax_until: req.body.tax_until ? String(req.body.tax_until).trim() : null,
      plate_type: req.body.plate_type ? String(req.body.plate_type).trim() : null,
      body_type: String(req.body.body_type || model.body_type || 'SUV').trim(),
      badge: req.body.badge ? String(req.body.badge).trim() : null,
      image_url: imageUrl,
      highlights: parseHighlights(req.body.highlights),
      is_available: parseBool(req.body.is_available, true),
      is_published: parseBool(req.body.is_published, true),
      sort_order: Number(req.body.sort_order || 0),
    });

    const full = await CarListing.findByPk(created.id, { include: listingIncludes });
    return ok(res, full, 'Unit mobil berhasil ditambahkan ke showroom', 201);
  } catch (err) {
    if (uploadedUrl) removeShowroomUpload(uploadedUrl);
    next(err);
  }
}

async function updateListing(req, res, next) {
  const uploadedUrl = req.file ? `/uploads/showroom/${req.file.filename}` : null;
  try {
    const item = await CarListing.findByPk(req.params.id);
    if (!item) {
      if (uploadedUrl) removeShowroomUpload(uploadedUrl);
      return fail(res, 'Unit mobil tidak ditemukan', 404);
    }

    const carBrandId =
      req.body.car_brand_id !== undefined ? Number(req.body.car_brand_id) : item.car_brand_id;
    const carModelId =
      req.body.car_model_id !== undefined ? Number(req.body.car_model_id) : item.car_model_id;

    if (req.body.car_brand_id !== undefined || req.body.car_model_id !== undefined) {
      const [brand, model] = await Promise.all([
        CarBrand.findByPk(carBrandId),
        CarModel.findByPk(carModelId),
      ]);
      if (!brand || !model || model.car_brand_id !== brand.id) {
        if (uploadedUrl) removeShowroomUpload(uploadedUrl);
        return fail(res, 'Kombinasi merek dan tipe mobil tidak valid', 400);
      }
    }

    let nextImageUrl = item.image_url;
    if (uploadedUrl) {
      removeShowroomUpload(item.image_url);
      nextImageUrl = uploadedUrl;
    } else if (req.body.image_url !== undefined) {
      nextImageUrl = String(req.body.image_url).trim() || item.image_url;
    }

    await item.update({
      car_brand_id: carBrandId,
      car_model_id: carModelId,
      title: req.body.title !== undefined ? String(req.body.title).trim() : item.title,
      year: req.body.year !== undefined ? Number(req.body.year) : item.year,
      price: req.body.price !== undefined ? Number(req.body.price) : item.price,
      mileage: req.body.mileage !== undefined ? String(req.body.mileage).trim() : item.mileage,
      transmission:
        req.body.transmission !== undefined ? String(req.body.transmission).trim() : item.transmission,
      transmission_detail:
        req.body.transmission_detail !== undefined
          ? String(req.body.transmission_detail).trim() || null
          : item.transmission_detail,
      engine: req.body.engine !== undefined ? String(req.body.engine).trim() : item.engine,
      fuel: req.body.fuel !== undefined ? String(req.body.fuel).trim() : item.fuel,
      color: req.body.color !== undefined ? String(req.body.color).trim() || null : item.color,
      tax_until:
        req.body.tax_until !== undefined ? String(req.body.tax_until).trim() || null : item.tax_until,
      plate_type:
        req.body.plate_type !== undefined
          ? String(req.body.plate_type).trim() || null
          : item.plate_type,
      body_type:
        req.body.body_type !== undefined ? String(req.body.body_type).trim() : item.body_type,
      badge: req.body.badge !== undefined ? String(req.body.badge).trim() || null : item.badge,
      image_url: nextImageUrl,
      highlights:
        req.body.highlights !== undefined ? parseHighlights(req.body.highlights) : item.highlights,
      is_available:
        req.body.is_available !== undefined
          ? parseBool(req.body.is_available, item.is_available)
          : item.is_available,
      is_published:
        req.body.is_published !== undefined
          ? parseBool(req.body.is_published, item.is_published)
          : item.is_published,
      sort_order:
        req.body.sort_order !== undefined ? Number(req.body.sort_order) : item.sort_order,
    });

    const full = await CarListing.findByPk(item.id, { include: listingIncludes });
    return ok(res, full, 'Unit mobil berhasil diperbarui');
  } catch (err) {
    if (uploadedUrl) removeShowroomUpload(uploadedUrl);
    next(err);
  }
}

async function deleteListing(req, res, next) {
  try {
    const item = await CarListing.findByPk(req.params.id);
    if (!item) return fail(res, 'Unit mobil tidak ditemukan', 404);

    const oldImg = item.image_url;
    await item.destroy();
    removeShowroomUpload(oldImg);
    return ok(res, { id: item.id }, 'Unit mobil berhasil dihapus');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPublicShowroom,
  getSettingsAdmin,
  updateSettingsAdmin,
  listBrandsAdmin,
  createBrand,
  updateBrand,
  deleteBrand,
  createModel,
  updateModel,
  deleteModel,
  listListingsAdmin,
  createListing,
  updateListing,
  deleteListing,
};
