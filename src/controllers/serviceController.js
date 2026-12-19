const { Service } = require('../models');
const slugify = require('../utils/slugify');
const { ok, fail } = require('../utils/apiResponse');

async function listPublic(_req, res, next) {
  try {
    const items = await Service.findAll({
      where: { is_published: true },
      order: [['sort_order', 'ASC'], ['id', 'ASC']],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function listAdmin(_req, res, next) {
  try {
    const items = await Service.findAll({
      order: [['sort_order', 'ASC'], ['id', 'ASC']],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const item = await Service.create({
      ...req.body,
      slug: req.body.slug ? slugify(req.body.slug) : slugify(req.body.title),
    });
    return ok(res, item, 'Service created', 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const item = await Service.findByPk(req.params.id);
    if (!item) return fail(res, 'Service not found', 404);
    await item.update({
      ...req.body,
      slug: req.body.slug ? slugify(req.body.slug) : slugify(req.body.title),
    });
    return ok(res, item, 'Service updated');
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const item = await Service.findByPk(req.params.id);
    if (!item) return fail(res, 'Service not found', 404);
    await item.destroy();
    return ok(res, null, 'Service deleted');
  } catch (err) {
    next(err);
  }
}

module.exports = { listPublic, listAdmin, create, update, remove };
