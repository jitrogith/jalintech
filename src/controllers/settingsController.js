const { WebsiteSetting } = require('../models');
const { ok } = require('../utils/apiResponse');

async function getSettings(_req, res, next) {
  try {
    let settings = await WebsiteSetting.findOne({ order: [['id', 'ASC']] });
    if (!settings) {
      settings = await WebsiteSetting.create({});
    }
    return ok(res, settings);
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    let settings = await WebsiteSetting.findOne({ order: [['id', 'ASC']] });
    if (!settings) {
      settings = await WebsiteSetting.create({});
    }

    const body = req.body;
    let socialLinks = settings.social_links || {};
    if (body.social_links) {
      if (typeof body.social_links === 'string') {
        try {
          socialLinks = JSON.parse(body.social_links);
        } catch {
          socialLinks = settings.social_links || {};
        }
      } else {
        socialLinks = body.social_links;
      }
    }

    const logoFile = req.file;
    const resolvedLogo = logoFile
      ? `/uploads/settings/${logoFile.filename}`
      : body.logo_url !== undefined
        ? body.logo_url
        : settings.logo_url;

    await settings.update({
      company_name: body.company_name ?? settings.company_name,
      tagline: body.tagline ?? settings.tagline,
      logo_url: resolvedLogo,
      whatsapp_number: body.whatsapp_number ?? settings.whatsapp_number,
      email: body.email ?? settings.email,
      phone: body.phone ?? settings.phone,
      address: body.address ?? settings.address,
      business_hours: body.business_hours ?? settings.business_hours,
      google_maps_embed_url: body.google_maps_embed_url ?? settings.google_maps_embed_url,
      social_links: socialLinks,
      seo_title: body.seo_title ?? settings.seo_title,
      seo_description: body.seo_description ?? settings.seo_description,
      seo_keywords: body.seo_keywords ?? settings.seo_keywords,
    });

    return ok(res, settings, 'Website settings updated');
  } catch (err) {
    next(err);
  }
}

module.exports = { getSettings, updateSettings };
