const sequelize = require('../config/database');

const User = require('./User')(sequelize);
const Category = require('./Category')(sequelize);
const Template = require('./Template')(sequelize);
const TemplateImage = require('./TemplateImage')(sequelize);
const TemplateFeature = require('./TemplateFeature')(sequelize);
const Service = require('./Service')(sequelize);
const PricingPackage = require('./PricingPackage')(sequelize);
const PricingFeature = require('./PricingFeature')(sequelize);
const PortfolioProject = require('./PortfolioProject')(sequelize);
const PortfolioImage = require('./PortfolioImage')(sequelize);
const Inquiry = require('./Inquiry')(sequelize);
const InquiryNote = require('./InquiryNote')(sequelize);
const WebsiteSetting = require('./WebsiteSetting')(sequelize);
const ClientWebsite = require('./ClientWebsite')(sequelize);
const CarBrand = require('./CarBrand')(sequelize);
const CarModel = require('./CarModel')(sequelize);
const CarListing = require('./CarListing')(sequelize);
const ServiceAcService = require('./ServiceAcService')(sequelize);
const ServiceAcPortfolio = require('./ServiceAcPortfolio')(sequelize);
const ServiceAcTestimonial = require('./ServiceAcTestimonial')(sequelize);
const ServiceAcCustomer = require('./ServiceAcCustomer')(sequelize);
const ServiceAcRequest = require('./ServiceAcRequest')(sequelize);
const ServiceAcConversionEvent = require('./ServiceAcConversionEvent')(sequelize);
const floristModels = require('./FloristModels')(sequelize);

// Associations
Category.hasMany(Template, { foreignKey: 'category_id', as: 'templates' });
Template.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

Template.hasMany(TemplateImage, { foreignKey: 'template_id', as: 'images', onDelete: 'CASCADE' });
TemplateImage.belongsTo(Template, { foreignKey: 'template_id', as: 'template' });

Template.hasMany(TemplateFeature, { foreignKey: 'template_id', as: 'features', onDelete: 'CASCADE' });
TemplateFeature.belongsTo(Template, { foreignKey: 'template_id', as: 'template' });

PricingPackage.hasMany(PricingFeature, {
  foreignKey: 'pricing_package_id',
  as: 'features',
  onDelete: 'CASCADE',
});
PricingFeature.belongsTo(PricingPackage, {
  foreignKey: 'pricing_package_id',
  as: 'pricingPackage',
});

PortfolioProject.hasMany(PortfolioImage, {
  foreignKey: 'portfolio_project_id',
  as: 'images',
  onDelete: 'CASCADE',
});
PortfolioImage.belongsTo(PortfolioProject, {
  foreignKey: 'portfolio_project_id',
  as: 'project',
});

Template.hasMany(Inquiry, { foreignKey: 'template_id', as: 'inquiries' });
Inquiry.belongsTo(Template, { foreignKey: 'template_id', as: 'template' });

Service.hasMany(Inquiry, { foreignKey: 'service_id', as: 'inquiries' });
Inquiry.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

Inquiry.hasMany(InquiryNote, { foreignKey: 'inquiry_id', as: 'notes', onDelete: 'CASCADE' });
InquiryNote.belongsTo(Inquiry, { foreignKey: 'inquiry_id', as: 'inquiry' });

User.hasMany(InquiryNote, { foreignKey: 'user_id', as: 'inquiryNotes' });
InquiryNote.belongsTo(User, { foreignKey: 'user_id', as: 'author' });

Category.hasMany(ClientWebsite, { foreignKey: 'category_id', as: 'clientWebsites' });
ClientWebsite.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

CarBrand.hasMany(CarModel, { foreignKey: 'car_brand_id', as: 'models', onDelete: 'CASCADE' });
CarModel.belongsTo(CarBrand, { foreignKey: 'car_brand_id', as: 'brand' });

CarBrand.hasMany(CarListing, { foreignKey: 'car_brand_id', as: 'listings' });
CarListing.belongsTo(CarBrand, { foreignKey: 'car_brand_id', as: 'brand' });

CarModel.hasMany(CarListing, { foreignKey: 'car_model_id', as: 'listings' });
CarListing.belongsTo(CarModel, { foreignKey: 'car_model_id', as: 'model' });

ServiceAcCustomer.hasMany(ServiceAcRequest, { foreignKey: 'customer_id', as: 'requests', onDelete: 'SET NULL' });
ServiceAcRequest.belongsTo(ServiceAcCustomer, { foreignKey: 'customer_id', as: 'customer' });

ServiceAcService.hasMany(ServiceAcRequest, { foreignKey: 'service_id', as: 'requests', onDelete: 'SET NULL' });
ServiceAcRequest.belongsTo(ServiceAcService, { foreignKey: 'service_id', as: 'service' });

module.exports = {
  sequelize,
  User,
  Category,
  Template,
  TemplateImage,
  TemplateFeature,
  Service,
  PricingPackage,
  PricingFeature,
  PortfolioProject,
  PortfolioImage,
  Inquiry,
  InquiryNote,
  WebsiteSetting,
  ClientWebsite,
  CarBrand,
  CarModel,
  CarListing,
  ServiceAcService,
  ServiceAcPortfolio,
  ServiceAcTestimonial,
  ServiceAcCustomer,
  ServiceAcRequest,
  ServiceAcConversionEvent,
  ...floristModels,
};
