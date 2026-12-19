const { Category } = require('../models');
const slugify = require('../utils/slugify');
const { ok, fail } = require('../utils/apiResponse');

async function listPublic(_req, res, next) {
  try {
    const items = await Category.findAll({
      where: { is_active: true },
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function listAdmin(_req, res, next) {
  try {
    const items = await Category.findAll({
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const payload = {
      ...req.body,
      slug: req.body.slug ? slugify(req.body.slug) : slugify(req.body.name),
    };
    const item = await Category.create(payload);
    return ok(res, item, 'Category created', 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const item = await Category.findByPk(req.params.id);
    if (!item) return fail(res, 'Category not found', 404);

    const payload = {
      ...req.body,
      slug: req.body.slug ? slugify(req.body.slug) : slugify(req.body.name),
    };
    await item.update(payload);
    return ok(res, item, 'Category updated');
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const item = await Category.findByPk(req.params.id);
    if (!item) return fail(res, 'Category not found', 404);
    await item.destroy();
    return ok(res, null, 'Category deleted');
  } catch (err) {
    next(err);
  }
}

module.exports = { listPublic, listAdmin, create, update, remove };
