const { Inquiry, Template, PortfolioProject, Service, PricingPackage, ClientWebsite } = require('../models');
const { ok } = require('../utils/apiResponse');

async function getOverview(_req, res, next) {
  try {
    const [
      totalInquiries,
      newInquiries,
      totalTemplates,
      publishedTemplates,
      totalPortfolio,
      totalServices,
      totalPricing,
      totalClientWebsites,
      recentInquiries,
    ] = await Promise.all([
      Inquiry.count(),
      Inquiry.count({ where: { status: 'New' } }),
      Template.count(),
      Template.count({ where: { is_published: true } }),
      PortfolioProject.count(),
      Service.count(),
      PricingPackage.count(),
      ClientWebsite.count(),
      Inquiry.findAll({
        order: [['created_at', 'DESC']],
        limit: 5,
      }),
    ]);

    return ok(res, {
      metrics: {
        totalInquiries,
        newInquiries,
        totalTemplates,
        publishedTemplates,
        totalPortfolio,
        totalServices,
        totalPricing,
        totalClientWebsites,
      },
      recentInquiries,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getOverview };
