const { Op } = require('sequelize');
const { Inquiry, InquiryNote, Template, Service, User } = require('../models');
const { ok, fail } = require('../utils/apiResponse');

async function createPublic(req, res, next) {
  try {
    const payload = { ...req.body, status: 'New' };

    if (payload.template_id) {
      const tpl = await Template.findByPk(payload.template_id);
      if (tpl && !payload.selected_template_name) {
        payload.selected_template_name = tpl.name;
      }
      if (!tpl) payload.template_id = null;
    }

    if (payload.service_id) {
      const svc = await Service.findByPk(payload.service_id);
      if (!svc) payload.service_id = null;
    }

    const inquiry = await Inquiry.create(payload);
    return ok(res, inquiry, 'Inquiry submitted successfully', 201);
  } catch (err) {
    next(err);
  }
}

async function listAdmin(req, res, next) {
  try {
    const where = {};
    if (req.query.status && req.query.status !== 'All') {
      where.status = req.query.status;
    }
    if (req.query.search) {
      const q = `%${String(req.query.search).trim()}%`;
      where[Op.or] = [
        { customer_name: { [Op.like]: q } },
        { company_name: { [Op.like]: q } },
        { email: { [Op.like]: q } },
        { selected_template_name: { [Op.like]: q } },
      ];
    }

    const items = await Inquiry.findAll({
      where,
      include: [
        { model: Template, as: 'template', attributes: ['id', 'name', 'slug'] },
        { model: Service, as: 'service', attributes: ['id', 'title', 'slug'] },
        {
          model: InquiryNote,
          as: 'notes',
          include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
          separate: true,
          order: [['created_at', 'DESC']],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

async function getOneAdmin(req, res, next) {
  try {
    const inquiry = await Inquiry.findByPk(req.params.id, {
      include: [
        { model: Template, as: 'template', attributes: ['id', 'name', 'slug'] },
        { model: Service, as: 'service', attributes: ['id', 'title', 'slug'] },
        {
          model: InquiryNote,
          as: 'notes',
          include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
          separate: true,
          order: [['created_at', 'DESC']],
        },
      ],
    });
    if (!inquiry) return fail(res, 'Inquiry not found', 404);
    return ok(res, inquiry);
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const inquiry = await Inquiry.findByPk(req.params.id);
    if (!inquiry) return fail(res, 'Inquiry not found', 404);
    await inquiry.update({ status: req.body.status });
    return ok(res, inquiry, 'Inquiry status updated');
  } catch (err) {
    next(err);
  }
}

async function addNote(req, res, next) {
  try {
    const inquiry = await Inquiry.findByPk(req.params.id);
    if (!inquiry) return fail(res, 'Inquiry not found', 404);

    const note = await InquiryNote.create({
      inquiry_id: inquiry.id,
      user_id: req.user?.id || null,
      note: req.body.note,
    });

    const fullNote = await InquiryNote.findByPk(note.id, {
      include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
    });
    return ok(res, fullNote, 'Internal note added', 201);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const inquiry = await Inquiry.findByPk(req.params.id);
    if (!inquiry) return fail(res, 'Inquiry not found', 404);
    await inquiry.destroy();
    return ok(res, null, 'Inquiry deleted');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createPublic,
  listAdmin,
  getOneAdmin,
  updateStatus,
  addNote,
  remove,
};
