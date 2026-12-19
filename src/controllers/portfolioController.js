const { sequelize, PortfolioProject, PortfolioImage } = require('../models');
const slugify = require('../utils/slugify');
const { ok, fail } = require('../utils/apiResponse');

function parseArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  const str = String(val).trim();
  if (!str) return [];
  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str);
      return Array.isArray(parsed) ? parsed.map((v) => String(v).trim()).filter(Boolean) : [];
    } catch {
      // fall back
    }
  }
  return str.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
}

function parseBool(val, fallback = false) {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'boolean') return val;
  return String(val).toLowerCase() === 'true' || String(val) === '1';
}

const includeImages = [{ model: PortfolioImage, as: 'images', separate: true, order: [['sort_order', 'ASC']] }];

async function listPublic(req, res, next) {
  try {
    const where = { is_published: true };
    if (req.query.featured === 'true') {
      where.is_featured = true;
    }
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
    const items = await PortfolioProject.findAll({
      where,
      include: includeImages,
      order: [['sort_order', 'ASC'], ['created_at', 'DESC']],
      limit,
    });
    return ok(res, { items });
  } catch (err) {
    next(err);
  }
}

async function getBySlugPublic(req, res, next) {
  try {
    const project = await PortfolioProject.findOne({
      where: { slug: req.params.slug, is_published: true },
      include: includeImages,
    });
    if (!project) return fail(res, 'Portfolio project not found', 404);
    return ok(res, project);
  } catch (err) {
    next(err);
  }
}

async function listAdmin(_req, res, next) {
  try {
    const items = await PortfolioProject.findAll({
      include: includeImages,
      order: [['sort_order', 'ASC'], ['created_at', 'DESC']],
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
      title,
      slug,
      category_name,
      summary,
      description,
      challenge,
      solution,
      technologies,
      cover_image,
      demo_url,
      is_demo_sample,
      is_featured,
      is_published,
      sort_order,
    } = req.body;

    if (!title || !category_name || !summary) {
      await t.rollback();
      return fail(res, 'Title, category, and summary are required', 400);
    }

    const coverFile = req.files?.cover_image?.[0];
    const resolvedCover = coverFile
      ? `/uploads/portfolio/${coverFile.filename}`
      : cover_image || '/assets/portfolio-1.svg';

    const project = await PortfolioProject.create(
      {
        title: String(title).trim(),
        slug: slugify(slug || title),
        category_name: String(category_name).trim(),
        summary: String(summary).trim(),
        description: description || '',
        challenge: challenge || '',
        solution: solution || '',
        technologies: parseArray(technologies),
        cover_image: resolvedCover,
        demo_url: demo_url || '',
        is_demo_sample: parseBool(is_demo_sample, true),
        is_featured: parseBool(is_featured, false),
        is_published: parseBool(is_published, true),
        sort_order: Number(sort_order || 0),
      },
      { transaction: t }
    );

    const gallery = req.files?.images || [];
    if (gallery.length > 0) {
      await PortfolioImage.bulkCreate(
        gallery.map((f, idx) => ({
          portfolio_project_id: project.id,
          image_url: `/uploads/portfolio/${f.filename}`,
          caption: f.originalname,
          sort_order: idx,
        })),
        { transaction: t }
      );
    }

    await t.commit();
    const created = await PortfolioProject.findByPk(project.id, { include: includeImages });
    return ok(res, created, 'Portfolio project created', 201);
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function update(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const project = await PortfolioProject.findByPk(req.params.id);
    if (!project) {
      await t.rollback();
      return fail(res, 'Portfolio project not found', 404);
    }

    const body = req.body;
    const coverFile = req.files?.cover_image?.[0];
    const resolvedCover = coverFile
      ? `/uploads/portfolio/${coverFile.filename}`
      : body.cover_image !== undefined
        ? body.cover_image
        : project.cover_image;

    await project.update(
      {
        title: body.title ? String(body.title).trim() : project.title,
        slug: body.slug ? slugify(body.slug) : body.title ? slugify(body.title) : project.slug,
        category_name: body.category_name ? String(body.category_name).trim() : project.category_name,
        summary: body.summary !== undefined ? String(body.summary).trim() : project.summary,
        description: body.description !== undefined ? body.description : project.description,
        challenge: body.challenge !== undefined ? body.challenge : project.challenge,
        solution: body.solution !== undefined ? body.solution : project.solution,
        technologies:
          body.technologies !== undefined ? parseArray(body.technologies) : project.technologies,
        cover_image: resolvedCover,
        demo_url: body.demo_url !== undefined ? body.demo_url : project.demo_url,
        is_demo_sample:
          body.is_demo_sample !== undefined
            ? parseBool(body.is_demo_sample, true)
            : project.is_demo_sample,
        is_featured:
          body.is_featured !== undefined ? parseBool(body.is_featured) : project.is_featured,
        is_published:
          body.is_published !== undefined ? parseBool(body.is_published) : project.is_published,
        sort_order:
          body.sort_order !== undefined ? Number(body.sort_order) : project.sort_order,
      },
      { transaction: t }
    );

    const gallery = req.files?.images || [];
    if (gallery.length > 0) {
      const count = await PortfolioImage.count({
        where: { portfolio_project_id: project.id },
        transaction: t,
      });
      await PortfolioImage.bulkCreate(
        gallery.map((f, idx) => ({
          portfolio_project_id: project.id,
          image_url: `/uploads/portfolio/${f.filename}`,
          caption: f.originalname,
          sort_order: count + idx,
        })),
        { transaction: t }
      );
    }

    await t.commit();
    const updated = await PortfolioProject.findByPk(project.id, { include: includeImages });
    return ok(res, updated, 'Portfolio project updated');
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const project = await PortfolioProject.findByPk(req.params.id);
    if (!project) return fail(res, 'Portfolio project not found', 404);
    await project.destroy();
    return ok(res, null, 'Portfolio project deleted');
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
  remove,
};
