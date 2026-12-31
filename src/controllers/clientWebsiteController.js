const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const { ClientWebsite, Category, Template } = require('../models');
const slugify = require('../utils/slugify');
const { ok, fail } = require('../utils/apiResponse');
const { buildDefaultSocialLinks, parseSocialLinks } = require('../utils/socialMedia');
const { exportClientWebsiteToProduction } = require('../services/productionExportService');
const { buildZipFromDirectory } = require('../utils/zipBuilder');

const RESERVED_SUBDOMAINS = new Set([
  'www',
  'api',
  'admin',
  'mail',
  'webmail',
  'cpanel',
  'whm',
  'ftp',
  'ns1',
  'ns2',
  'localhost',
  'jalintech',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseBool(val, fallback = true) {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'boolean') return val;
  return String(val).toLowerCase() === 'true' || String(val) === '1';
}

function removeUploadedLogo(logoUrl) {
  if (!logoUrl || !logoUrl.startsWith('/uploads/client-websites/')) return;
  const filename = path.basename(logoUrl);
  const fullPath = path.resolve(__dirname, '../../uploads/client-websites', filename);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Ignore cleanup failure for missing/locked files
    }
  }
}

async function resolveUniqueSubdomain(rawSubdomain, companyName, excludeId = null) {
  const base = slugify(rawSubdomain || companyName) || 'client-site';
  const normalizedBase = base.slice(0, 63).replace(/^-+|-+$/g, '') || 'client-site';

  if (rawSubdomain) {
    if (RESERVED_SUBDOMAINS.has(normalizedBase)) {
      const err = new Error(`Subdomain "${normalizedBase}" is reserved and cannot be used`);
      err.status = 400;
      throw err;
    }
    const where = { subdomain: normalizedBase };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    const existing = await ClientWebsite.findOne({ where });
    if (existing) {
      const err = new Error(`Subdomain "${normalizedBase}" is already in use`);
      err.status = 409;
      throw err;
    }
    return normalizedBase;
  }

  let candidate = RESERVED_SUBDOMAINS.has(normalizedBase) ? `${normalizedBase}-web` : normalizedBase;
  let counter = 2;
  // Auto-increment suffix only when the subdomain was omitted and auto-derived
  while (true) {
    const where = { subdomain: candidate };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    const existing = await ClientWebsite.findOne({ where });
    if (!existing && !RESERVED_SUBDOMAINS.has(candidate)) {
      return candidate;
    }
    candidate = `${normalizedBase}-${counter}`;
    counter += 1;
  }
}

function validatePayload(body, isUpdate = false) {
  const errors = [];
  const companyName = body.company_name !== undefined ? String(body.company_name).trim() : undefined;
  const address = body.address !== undefined ? String(body.address).trim() : undefined;
  const phone = body.phone !== undefined ? String(body.phone).trim() : undefined;
  const email = body.email !== undefined ? String(body.email).trim() : undefined;
  const categoryId = body.category_id !== undefined ? Number(body.category_id) : undefined;

  if (!isUpdate || companyName !== undefined) {
    if (!companyName || companyName.length < 2) {
      errors.push({ field: 'company_name', message: 'Company name is required (min 2 characters)' });
    }
  }
  if (!isUpdate || categoryId !== undefined) {
    if (!categoryId || Number.isNaN(categoryId)) {
      errors.push({ field: 'category_id', message: 'Valid category is required' });
    }
  }
  if (!isUpdate || address !== undefined) {
    if (!address || address.length < 3) {
      errors.push({ field: 'address', message: 'Address is required (min 3 characters)' });
    }
  }
  if (!isUpdate || phone !== undefined) {
    if (!phone || phone.length < 6) {
      errors.push({ field: 'phone', message: 'Phone / WhatsApp number is required (min 6 characters)' });
    }
  }
  if (email) {
    if (!EMAIL_REGEX.test(email)) {
      errors.push({ field: 'email', message: 'Invalid email format' });
    }
  }

  return errors;
}

const categoryInclude = {
  model: Category,
  as: 'category',
  attributes: ['id', 'name', 'slug', 'description'],
};

function normalizeSiteConfig(siteObj) {
  const plain = siteObj.get ? siteObj.get({ plain: true }) : siteObj;
  const cfg = plain.custom_config && typeof plain.custom_config === 'object' ? plain.custom_config : {};
  return {
    ...plain,
    custom_config: {
      ...cfg,
      show_social_media: cfg.show_social_media !== undefined ? parseBool(cfg.show_social_media, true) : true,
      social_links: parseSocialLinks(cfg.social_links, buildDefaultSocialLinks(plain.subdomain || 'klien')),
    },
  };
}

async function listPublic(_req, res, next) {
  try {
    const items = await ClientWebsite.findAll({
      where: { is_published: true },
      include: [categoryInclude],
      order: [['created_at', 'DESC']],
    });
    return ok(res, items.map(normalizeSiteConfig));
  } catch (err) {
    next(err);
  }
}

async function getBySubdomainPublic(req, res, next) {
  try {
    const subdomain = String(req.params.subdomain || '').trim().toLowerCase();
    if (!subdomain) {
      return fail(res, 'Subdomain is required', 400);
    }

    const item = await ClientWebsite.findOne({
      where: { subdomain, is_published: true },
      include: [categoryInclude],
    });

    if (!item) {
      return fail(res, 'Client website not found or not published', 404);
    }
    return ok(res, normalizeSiteConfig(item));
  } catch (err) {
    next(err);
  }
}

async function listAdmin(req, res, next) {
  try {
    const where = {};
    if (req.query.category_id && req.query.category_id !== 'all') {
      where.category_id = Number(req.query.category_id);
    }
    if (req.query.status === 'published') where.is_published = true;
    if (req.query.status === 'draft') where.is_published = false;
    if (req.query.search) {
      const q = `%${String(req.query.search).trim()}%`;
      where[Op.or] = [
        { company_name: { [Op.like]: q } },
        { subdomain: { [Op.like]: q } },
        { address: { [Op.like]: q } },
        { phone: { [Op.like]: q } },
      ];
    }

    const items = await ClientWebsite.findAll({
      where,
      include: [categoryInclude],
      order: [['created_at', 'DESC']],
    });
    return ok(res, items.map(normalizeSiteConfig));
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const errors = validatePayload(req.body, false);
    if (errors.length > 0) {
      if (req.file) removeUploadedLogo(`/uploads/client-websites/${req.file.filename}`);
      return fail(res, errors[0].message, 400, errors);
    }

    const category = await Category.findByPk(Number(req.body.category_id));
    if (!category) {
      if (req.file) removeUploadedLogo(`/uploads/client-websites/${req.file.filename}`);
      return fail(res, 'Selected category does not exist', 400);
    }

    const companyName = String(req.body.company_name).trim();
    const subdomain = await resolveUniqueSubdomain(req.body.subdomain, companyName);
    const logoUrl = req.file
      ? `/uploads/client-websites/${req.file.filename}`
      : req.body.logo_url
        ? String(req.body.logo_url).trim()
        : null;

    let templateMeta = {};
    if (req.body.template_id) {
      const tpl = await Template.findByPk(Number(req.body.template_id));
      if (tpl) {
        templateMeta = {
          template_id: tpl.id,
          template_slug: tpl.slug,
          template_name: tpl.name,
          template_demo_route: tpl.demo_route,
        };
      }
    } else if (req.body.template_slug || req.body.template_demo_route) {
      templateMeta = {
        template_id: null,
        template_slug: req.body.template_slug ? String(req.body.template_slug).trim() : null,
        template_name: req.body.template_name ? String(req.body.template_name).trim() : null,
        template_demo_route: req.body.template_demo_route ? String(req.body.template_demo_route).trim() : null,
      };
    }

    const created = await ClientWebsite.create({
      category_id: category.id,
      company_name: companyName,
      subdomain,
      logo_url: logoUrl,
      address: String(req.body.address).trim(),
      email: req.body.email ? String(req.body.email).trim() : null,
      phone: String(req.body.phone).trim(),
      tagline: req.body.tagline ? String(req.body.tagline).trim() : null,
      description: req.body.description ? String(req.body.description).trim() : null,
      custom_config: {
        ...templateMeta,
        show_social_media:
          req.body.show_social_media !== undefined ? parseBool(req.body.show_social_media, true) : true,
        social_links: parseSocialLinks(req.body.social_links, buildDefaultSocialLinks(subdomain)),
      },
      is_published: parseBool(req.body.is_published, true),
    });

    const fullRecord = await ClientWebsite.findByPk(created.id, { include: [categoryInclude] });
    return ok(res, normalizeSiteConfig(fullRecord), 'Client website created successfully', 201);
  } catch (err) {
    if (req.file) removeUploadedLogo(`/uploads/client-websites/${req.file.filename}`);
    next(err);
  }
}

async function update(req, res, next) {
  const uploadedLogoFile = req.file || req.files?.logo?.[0] || null;
  const uploadedQrisFile = req.files?.qris_image?.[0] || null;
  const uploadedHeroFile = req.files?.hero_image?.[0] || null;
  const uploadedAboutFile = req.files?.about_image?.[0] || null;
  const cleanupUploaded = () => {
    [uploadedLogoFile, uploadedQrisFile, uploadedHeroFile, uploadedAboutFile].forEach((f) => {
      if (f) removeUploadedLogo(`/uploads/client-websites/${f.filename}`);
    });
  };

  try {
    const item = await ClientWebsite.findByPk(req.params.id);
    if (!item) {
      cleanupUploaded();
      return fail(res, 'Client website not found', 404);
    }

    const errors = validatePayload(req.body, true);
    if (errors.length > 0) {
      cleanupUploaded();
      return fail(res, errors[0].message, 400, errors);
    }

    let categoryId = item.category_id;
    if (req.body.category_id !== undefined) {
      const category = await Category.findByPk(Number(req.body.category_id));
      if (!category) {
        cleanupUploaded();
        return fail(res, 'Selected category does not exist', 400);
      }
      categoryId = category.id;
    }

    const nextCompanyName =
      req.body.company_name !== undefined ? String(req.body.company_name).trim() : item.company_name;

    let nextSubdomain = item.subdomain;
    if (req.body.subdomain !== undefined) {
      const trimmedSub = String(req.body.subdomain).trim();
      if (trimmedSub !== item.subdomain) {
        nextSubdomain = await resolveUniqueSubdomain(trimmedSub, nextCompanyName, item.id);
      }
    }

    let nextLogoUrl = item.logo_url;
    if (uploadedLogoFile) {
      removeUploadedLogo(item.logo_url);
      nextLogoUrl = `/uploads/client-websites/${uploadedLogoFile.filename}`;
    } else if (parseBool(req.body.remove_logo, false)) {
      removeUploadedLogo(item.logo_url);
      nextLogoUrl = null;
    } else if (req.body.logo_url !== undefined) {
      nextLogoUrl = req.body.logo_url ? String(req.body.logo_url).trim() : null;
    }

    const prevCfg = item.custom_config && typeof item.custom_config === 'object' ? item.custom_config : {};
    let templatePatch = {};
    if (req.body.template_id !== undefined) {
      if (req.body.template_id) {
        const tpl = await Template.findByPk(Number(req.body.template_id));
        if (tpl) {
          templatePatch = {
            template_id: tpl.id,
            template_slug: tpl.slug,
            template_name: tpl.name,
            template_demo_route: tpl.demo_route,
          };
        }
      } else {
        templatePatch = {
          template_id: null,
          template_slug: null,
          template_name: null,
          template_demo_route: null,
        };
      }
    }

    let nextFloristSettings = prevCfg.florist_settings && typeof prevCfg.florist_settings === 'object'
      ? { ...prevCfg.florist_settings }
      : undefined;
    if (req.body.florist_settings !== undefined) {
      let incomingFlorist = req.body.florist_settings;
      if (typeof incomingFlorist === 'string') {
        try {
          incomingFlorist = JSON.parse(incomingFlorist);
        } catch {
          incomingFlorist = {};
        }
      }
      if (incomingFlorist && typeof incomingFlorist === 'object' && !Array.isArray(incomingFlorist)) {
        nextFloristSettings = { ...(nextFloristSettings || {}), ...incomingFlorist };
      }
    }
    if (uploadedQrisFile) {
      removeUploadedLogo(nextFloristSettings?.qris_image);
      nextFloristSettings = { ...(nextFloristSettings || {}), qris_image: `/uploads/client-websites/${uploadedQrisFile.filename}` };
    }
    if (uploadedHeroFile) {
      removeUploadedLogo(nextFloristSettings?.hero_image);
      nextFloristSettings = { ...(nextFloristSettings || {}), hero_image: `/uploads/client-websites/${uploadedHeroFile.filename}` };
    }
    if (uploadedAboutFile) {
      removeUploadedLogo(nextFloristSettings?.about_image);
      nextFloristSettings = { ...(nextFloristSettings || {}), about_image: `/uploads/client-websites/${uploadedAboutFile.filename}` };
    }

    const nextConfig = {
      ...prevCfg,
      ...templatePatch,
      ...(nextFloristSettings !== undefined ? { florist_settings: nextFloristSettings } : {}),
      show_social_media:
        req.body.show_social_media !== undefined
          ? parseBool(req.body.show_social_media, true)
          : prevCfg.show_social_media !== undefined
            ? parseBool(prevCfg.show_social_media, true)
            : true,
      social_links:
        req.body.social_links !== undefined
          ? parseSocialLinks(
              req.body.social_links,
              prevCfg.social_links || buildDefaultSocialLinks(nextSubdomain)
            )
          : parseSocialLinks(prevCfg.social_links, buildDefaultSocialLinks(nextSubdomain)),
    };

    await item.update({
      category_id: categoryId,
      company_name: nextCompanyName,
      subdomain: nextSubdomain,
      logo_url: nextLogoUrl,
      address: req.body.address !== undefined ? String(req.body.address).trim() : item.address,
      email:
        req.body.email !== undefined
          ? String(req.body.email).trim() || null
          : item.email,
      phone: req.body.phone !== undefined ? String(req.body.phone).trim() : item.phone,
      tagline:
        req.body.tagline !== undefined
          ? String(req.body.tagline).trim() || null
          : item.tagline,
      description:
        req.body.description !== undefined
          ? String(req.body.description).trim() || null
          : item.description,
      custom_config: nextConfig,
      is_published:
        req.body.is_published !== undefined
          ? parseBool(req.body.is_published, item.is_published)
          : item.is_published,
    });

    const fullRecord = await ClientWebsite.findByPk(item.id, { include: [categoryInclude] });
    return ok(res, normalizeSiteConfig(fullRecord), 'Client website updated successfully');
  } catch (err) {
    cleanupUploaded();
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const item = await ClientWebsite.findByPk(req.params.id);
    if (!item) {
      return fail(res, 'Client website not found', 404);
    }

    const oldLogo = item.logo_url;
    await item.destroy();
    removeUploadedLogo(oldLogo);
    return ok(res, { id: item.id }, 'Client website deleted successfully');
  } catch (err) {
    next(err);
  }
}

async function exportProduction(req, res, next) {
  try {
    const result = await exportClientWebsiteToProduction(req.params.id);
    const site = await ClientWebsite.findByPk(req.params.id);
    if (site) {
      const prevCfg = site.custom_config && typeof site.custom_config === 'object' ? site.custom_config : {};
      await site.update({
        custom_config: {
          ...prevCfg,
          production_exported_at: result.exported_at,
          production_relative_path: result.relative_path,
        },
      });
    }
    return ok(res, result, `Paket production siap di folder ${result.relative_path}`);
  } catch (err) {
    next(err);
  }
}

async function downloadProductionZip(req, res, next) {
  try {
    const result = await exportClientWebsiteToProduction(req.params.id);
    const zipBuffer = buildZipFromDirectory(result.export_path, result.folder_name);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${result.folder_name}-production.zip"`
    );
    res.setHeader('Content-Length', String(zipBuffer.length));
    return res.send(zipBuffer);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listPublic,
  getBySubdomainPublic,
  listAdmin,
  create,
  update,
  remove,
  exportProduction,
  downloadProductionZip,
};
