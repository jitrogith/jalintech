const { Op } = require('sequelize');
const {
  sequelize,
  Template,
  Category,
  TemplateFeature,
  TemplateImage,
} = require('../models');
const slugify = require('../utils/slugify');
const { ok, fail } = require('../utils/apiResponse');

function parseArrayField(val) {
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
        // fall through to comma split
      }
    }
    return trimmed
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseBool(val, fallback = false) {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'boolean') return val;
  return String(val).toLowerCase() === 'true' || String(val) === '1';
}

const templateIncludes = [
  { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
  { model: TemplateFeature, as: 'features', separate: true, order: [['sort_order', 'ASC']] },
  { model: TemplateImage, as: 'images', separate: true, order: [['sort_order', 'ASC']] },
];

async function listPublic(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 9)));
    const offset = (page - 1) * limit;

    const where = { is_published: true };
    if (req.query.featured === 'true') {
      where.is_featured = true;
    }

    if (req.query.search) {
      const q = `%${String(req.query.search).trim()}%`;
      where[Op.or] = [
        { name: { [Op.like]: q } },
        { short_description: { [Op.like]: q } },
      ];
    }

    const categoryInclude = {
      model: Category,
      as: 'category',
      attributes: ['id', 'name', 'slug'],
      ...(req.query.category && req.query.category !== 'all'
        ? { where: { slug: req.query.category }, required: true }
        : {}),
    };

    let order = [['created_at', 'DESC']];
    switch (req.query.sort) {
      case 'popular':
        order = [['popularity_score', 'DESC'], ['created_at', 'DESC']];
        break;
      case 'price_asc':
        order = [['starting_price', 'ASC']];
        break;
      case 'price_desc':
        order = [['starting_price', 'DESC']];
        break;
      default:
        order = [
          ['is_featured', 'DESC'],
          ['popularity_score', 'DESC'],
          ['created_at', 'DESC'],
          ['id', 'DESC'],
        ];
    }

    const { count, rows } = await Template.findAndCountAll({
      where,
      include: [
        categoryInclude,
        { model: TemplateFeature, as: 'features', separate: true, order: [['sort_order', 'ASC']] },
      ],
      order,
      limit,
      offset,
      distinct: true,
    });

    return ok(res, {
      items: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getBySlugPublic(req, res, next) {
  try {
    const template = await Template.findOne({
      where: { slug: req.params.slug, is_published: true },
      include: templateIncludes,
    });
    if (!template) return fail(res, 'Template not found', 404);

    const related = await Template.findAll({
      where: {
        is_published: true,
        id: { [Op.ne]: template.id },
      },
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: TemplateFeature, as: 'features', separate: true, order: [['sort_order', 'ASC']] },
      ],
      order: [
        [sequelize.literal(`CASE WHEN category_id = ${Number(template.category_id)} THEN 0 ELSE 1 END`), 'ASC'],
        ['popularity_score', 'DESC'],
      ],
      limit: 3,
    });

    return ok(res, { template, related });
  } catch (err) {
    next(err);
  }
}

async function listAdmin(_req, res, next) {
  try {
    const items = await Template.findAll({
      include: templateIncludes,
      order: [['created_at', 'DESC']],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const {
      category_id,
      name,
      slug,
      short_description,
      full_description,
      starting_price,
      demo_route,
      cover_image,
      tech_stack,
      pages_included,
      responsive_support,
      popularity_score,
      is_featured,
      is_published,
      features,
    } = req.body;

    if (!name || !category_id || !short_description || !demo_route) {
      await t.rollback();
      return fail(res, 'Name, category, short description, and demo route are required', 400);
    }

    const coverFile = req.files?.cover_image?.[0];
    const resolvedCover = coverFile
      ? `/uploads/templates/${coverFile.filename}`
      : cover_image || '/assets/placeholder-template.svg';

    const template = await Template.create(
      {
        category_id: Number(category_id),
        name: String(name).trim(),
        slug: slugify(slug || name),
        short_description: String(short_description).trim(),
        full_description: full_description || '',
        starting_price: Number(starting_price || 0),
        demo_route: String(demo_route).trim(),
        cover_image: resolvedCover,
        tech_stack: parseArrayField(tech_stack),
        pages_included: parseArrayField(pages_included),
        responsive_support: parseBool(responsive_support, true),
        popularity_score: Number(popularity_score || 50),
        is_featured: parseBool(is_featured, false),
        is_published: parseBool(is_published, true),
      },
      { transaction: t }
    );

    const parsedFeatures = parseArrayField(features);
    if (parsedFeatures.length > 0) {
      await TemplateFeature.bulkCreate(
        parsedFeatures.map((text, idx) => ({
          template_id: template.id,
          feature_text: text,
          sort_order: idx,
        })),
        { transaction: t }
      );
    }

    const screenshotFiles = req.files?.screenshots || [];
    if (screenshotFiles.length > 0) {
      await TemplateImage.bulkCreate(
        screenshotFiles.map((f, idx) => ({
          template_id: template.id,
          image_url: `/uploads/templates/${f.filename}`,
          caption: f.originalname,
          sort_order: idx,
        })),
        { transaction: t }
      );
    }

    await t.commit();
    const created = await Template.findByPk(template.id, { include: templateIncludes });
    return ok(res, created, 'Template created', 201);
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function update(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const template = await Template.findByPk(req.params.id);
    if (!template) {
      await t.rollback();
      return fail(res, 'Template not found', 404);
    }

    const body = req.body;
    const coverFile = req.files?.cover_image?.[0];
    const resolvedCover = coverFile
      ? `/uploads/templates/${coverFile.filename}`
      : body.cover_image !== undefined
        ? body.cover_image
        : template.cover_image;

    await template.update(
      {
        category_id: body.category_id ? Number(body.category_id) : template.category_id,
        name: body.name ? String(body.name).trim() : template.name,
        slug: body.slug ? slugify(body.slug) : body.name ? slugify(body.name) : template.slug,
        short_description:
          body.short_description !== undefined
            ? String(body.short_description).trim()
            : template.short_description,
        full_description:
          body.full_description !== undefined ? body.full_description : template.full_description,
        starting_price:
          body.starting_price !== undefined ? Number(body.starting_price) : template.starting_price,
        demo_route: body.demo_route !== undefined ? String(body.demo_route).trim() : template.demo_route,
        cover_image: resolvedCover,
        tech_stack:
          body.tech_stack !== undefined ? parseArrayField(body.tech_stack) : template.tech_stack,
        pages_included:
          body.pages_included !== undefined
            ? parseArrayField(body.pages_included)
            : template.pages_included,
        responsive_support:
          body.responsive_support !== undefined
            ? parseBool(body.responsive_support, true)
            : template.responsive_support,
        popularity_score:
          body.popularity_score !== undefined
            ? Number(body.popularity_score)
            : template.popularity_score,
        is_featured:
          body.is_featured !== undefined ? parseBool(body.is_featured) : template.is_featured,
        is_published:
          body.is_published !== undefined ? parseBool(body.is_published) : template.is_published,
      },
      { transaction: t }
    );

    if (body.features !== undefined) {
      await TemplateFeature.destroy({ where: { template_id: template.id }, transaction: t });
      const parsedFeatures = parseArrayField(body.features);
      if (parsedFeatures.length > 0) {
        await TemplateFeature.bulkCreate(
          parsedFeatures.map((text, idx) => ({
            template_id: template.id,
            feature_text: text,
            sort_order: idx,
          })),
          { transaction: t }
        );
      }
    }

    const screenshotFiles = req.files?.screenshots || [];
    if (screenshotFiles.length > 0) {
      const existingCount = await TemplateImage.count({
        where: { template_id: template.id },
        transaction: t,
      });
      await TemplateImage.bulkCreate(
        screenshotFiles.map((f, idx) => ({
          template_id: template.id,
          image_url: `/uploads/templates/${f.filename}`,
          caption: f.originalname,
          sort_order: existingCount + idx,
        })),
        { transaction: t }
      );
    }

    await t.commit();
    const updated = await Template.findByPk(template.id, { include: templateIncludes });
    return ok(res, updated, 'Template updated');
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function removeScreenshot(req, res, next) {
  try {
    const img = await TemplateImage.findOne({
      where: { id: req.params.imageId, template_id: req.params.id },
    });
    if (!img) return fail(res, 'Screenshot not found', 404);
    await img.destroy();
    return ok(res, null, 'Screenshot removed');
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const template = await Template.findByPk(req.params.id);
    if (!template) return fail(res, 'Template not found', 404);
    await template.destroy();
    return ok(res, null, 'Template deleted');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listPublic,
  getBySlugPublic,
  listAdmin,
  create,
  update,
  removeScreenshot,
  remove,
};
