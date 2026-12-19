const { sequelize, PricingPackage, PricingFeature } = require('../models');
const slugify = require('../utils/slugify');
const { ok, fail } = require('../utils/apiResponse');

const includeFeatures = [{ model: PricingFeature, as: 'features', separate: true, order: [['sort_order', 'ASC']] }];

async function listPublic(_req, res, next) {
  try {
    const items = await PricingPackage.findAll({
      where: { is_published: true },
      include: includeFeatures,
      order: [['sort_order', 'ASC'], ['id', 'ASC']],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function listAdmin(_req, res, next) {
  try {
    const items = await PricingPackage.findAll({
      include: includeFeatures,
      order: [['sort_order', 'ASC'], ['id', 'ASC']],
    });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { features = [], ...rest } = req.body;
    const pkg = await PricingPackage.create(
      {
        ...rest,
        slug: rest.slug ? slugify(rest.slug) : slugify(rest.name),
      },
      { transaction: t }
    );

    if (features.length > 0) {
      await PricingFeature.bulkCreate(
        features.map((text, idx) => ({
          pricing_package_id: pkg.id,
          feature_text: text,
          is_included: true,
          sort_order: idx,
        })),
        { transaction: t }
      );
    }

    await t.commit();
    const created = await PricingPackage.findByPk(pkg.id, { include: includeFeatures });
    return ok(res, created, 'Pricing package created', 201);
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function update(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const pkg = await PricingPackage.findByPk(req.params.id);
    if (!pkg) {
      await t.rollback();
      return fail(res, 'Pricing package not found', 404);
    }

    const { features = [], ...rest } = req.body;
    await pkg.update(
      {
        ...rest,
        slug: rest.slug ? slugify(rest.slug) : slugify(rest.name),
      },
      { transaction: t }
    );

    await PricingFeature.destroy({ where: { pricing_package_id: pkg.id }, transaction: t });
    if (features.length > 0) {
      await PricingFeature.bulkCreate(
        features.map((text, idx) => ({
          pricing_package_id: pkg.id,
          feature_text: text,
          is_included: true,
          sort_order: idx,
        })),
        { transaction: t }
      );
    }

    await t.commit();
    const updated = await PricingPackage.findByPk(pkg.id, { include: includeFeatures });
    return ok(res, updated, 'Pricing package updated');
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const pkg = await PricingPackage.findByPk(req.params.id);
    if (!pkg) return fail(res, 'Pricing package not found', 404);
    await pkg.destroy();
    return ok(res, null, 'Pricing package deleted');
  } catch (err) {
    next(err);
  }
}

module.exports = { listPublic, listAdmin, create, update, remove };
