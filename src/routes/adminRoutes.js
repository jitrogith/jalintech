const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const express = require('express');
const env = require('../config/env');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const createUploadMiddleware = require('../middleware/upload');
const {
  categorySchema,
  serviceSchema,
  pricingSchema,
  inquiryUpdateSchema,
  inquiryNoteSchema,
  serviceAcCustomerSchema,
  serviceAcTestimonialSchema,
} = require('../validators/schemas');

const dashboardCtrl = require('../controllers/dashboardController');
const templateCtrl = require('../controllers/templateController');
const categoryCtrl = require('../controllers/categoryController');
const serviceCtrl = require('../controllers/serviceController');
const pricingCtrl = require('../controllers/pricingController');
const portfolioCtrl = require('../controllers/portfolioController');
const inquiryCtrl = require('../controllers/inquiryController');
const settingsCtrl = require('../controllers/settingsController');
const clientWebsiteCtrl = require('../controllers/clientWebsiteController');
const showroomCtrl = require('../controllers/showroomController');
const serviceAcCtrl = require('../controllers/serviceAcController');
const floristCtrl = require('../controllers/floristController');
const { ensureFloristReady } = require('../utils/ensureFlorist');

const floristReadyMiddleware = async (_req, _res, next) => {
  try {
    await ensureFloristReady();
    next();
  } catch (err) {
    next(err);
  }
};

const router = express.Router();

const uploadTemplate = createUploadMiddleware('templates');
const uploadPortfolio = createUploadMiddleware('portfolio');
const uploadSettings = createUploadMiddleware('settings');
const uploadClientWebsite = createUploadMiddleware('client-websites');
const uploadShowroom = createUploadMiddleware('showroom');
const uploadServiceAc = createUploadMiddleware('serviceac');
const uploadFlorist = createUploadMiddleware('florist');
const floristBulkDir = path.resolve(__dirname, '../../uploads/florist');
fs.mkdirSync(floristBulkDir, { recursive: true });
const BULK_ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const BULK_ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const uploadFloristBulk = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, floristBulkDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeExt = BULK_ALLOWED_EXT.has(ext) ? ext : '.jpg';
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
    },
  }),
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!BULK_ALLOWED_MIME.has(file.mimetype) || !BULK_ALLOWED_EXT.has(ext)) {
      const err = new Error('Hanya file gambar JPG, JPEG, PNG, dan WEBP yang diizinkan.');
      err.status = 400;
      return cb(err, false);
    }
    cb(null, true);
  },
  limits: {
    fileSize: env.uploadMaxSizeBytes,
    files: 150,
    fieldSize: 10 * 1024 * 1024,
  },
});

router.use(authenticate);
router.use(authorize(['super_admin', 'admin', 'editor']));

// Dashboard Overview
router.get('/dashboard', authorize(['super_admin', 'admin']), dashboardCtrl.getOverview);

// Templates CRUD
router.get('/templates', authorize(['super_admin', 'admin']), templateCtrl.listAdmin);
router.post(
  '/templates',
  authorize(['super_admin', 'admin']),
  uploadTemplate.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'screenshots', maxCount: 6 },
  ]),
  templateCtrl.create
);
router.put(
  '/templates/:id',
  authorize(['super_admin', 'admin']),
  uploadTemplate.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'screenshots', maxCount: 6 },
  ]),
  templateCtrl.update
);
router.delete('/templates/:id/screenshots/:imageId', authorize(['super_admin', 'admin']), templateCtrl.removeScreenshot);
router.delete('/templates/:id', authorize(['super_admin', 'admin']), templateCtrl.remove);

// Categories CRUD
router.get('/categories', authorize(['super_admin', 'admin']), categoryCtrl.listAdmin);
router.post('/categories', authorize(['super_admin', 'admin']), validate(categorySchema), categoryCtrl.create);
router.put('/categories/:id', authorize(['super_admin', 'admin']), validate(categorySchema), categoryCtrl.update);
router.delete('/categories/:id', authorize(['super_admin', 'admin']), categoryCtrl.remove);

// Services CRUD
router.get('/services', authorize(['super_admin', 'admin']), serviceCtrl.listAdmin);
router.post('/services', authorize(['super_admin', 'admin']), validate(serviceSchema), serviceCtrl.create);
router.put('/services/:id', authorize(['super_admin', 'admin']), validate(serviceSchema), serviceCtrl.update);
router.delete('/services/:id', authorize(['super_admin', 'admin']), serviceCtrl.remove);

// Pricing CRUD
router.get('/pricing', authorize(['super_admin', 'admin']), pricingCtrl.listAdmin);
router.post('/pricing', authorize(['super_admin', 'admin']), validate(pricingSchema), pricingCtrl.create);
router.put('/pricing/:id', authorize(['super_admin', 'admin']), validate(pricingSchema), pricingCtrl.update);
router.delete('/pricing/:id', authorize(['super_admin', 'admin']), pricingCtrl.remove);

// Portfolio CRUD
router.get('/portfolio', authorize(['super_admin', 'admin']), portfolioCtrl.listAdmin);
router.post(
  '/portfolio',
  authorize(['super_admin', 'admin']),
  uploadPortfolio.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'images', maxCount: 6 },
  ]),
  portfolioCtrl.create
);
router.put(
  '/portfolio/:id',
  authorize(['super_admin', 'admin']),
  uploadPortfolio.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'images', maxCount: 6 },
  ]),
  portfolioCtrl.update
);
router.delete('/portfolio/:id', authorize(['super_admin', 'admin']), portfolioCtrl.remove);

// Inquiries Management
router.get('/inquiries', authorize(['super_admin', 'admin']), inquiryCtrl.listAdmin);
router.get('/inquiries/:id', authorize(['super_admin', 'admin']), inquiryCtrl.getOneAdmin);
router.put('/inquiries/:id', authorize(['super_admin', 'admin']), validate(inquiryUpdateSchema), inquiryCtrl.updateStatus);
router.post('/inquiries/:id/notes', authorize(['super_admin', 'admin']), validate(inquiryNoteSchema), inquiryCtrl.addNote);
router.delete('/inquiries/:id', authorize(['super_admin', 'admin']), inquiryCtrl.remove);

// Website Settings
router.get('/settings', authorize(['super_admin', 'admin']), settingsCtrl.getSettings);
router.put('/settings', authorize(['super_admin', 'admin']), uploadSettings.single('logo'), settingsCtrl.updateSettings);

// Client Websites Builder CRUD
router.get('/client-websites', authorize(['super_admin', 'admin']), clientWebsiteCtrl.listAdmin);
router.post('/client-websites', authorize(['super_admin', 'admin']), uploadClientWebsite.single('logo'), clientWebsiteCtrl.create);
router.put(
  '/client-websites/:id',
  uploadClientWebsite.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'qris_image', maxCount: 1 },
    { name: 'hero_image', maxCount: 1 },
    { name: 'about_image', maxCount: 1 },
  ]),
  clientWebsiteCtrl.update
);
router.delete('/client-websites/:id', authorize(['super_admin', 'admin']), clientWebsiteCtrl.remove);
router.post('/client-websites/:id/export-production', authorize(['super_admin', 'admin']), clientWebsiteCtrl.exportProduction);
router.get('/client-websites/:id/export-zip', authorize(['super_admin', 'admin']), clientWebsiteCtrl.downloadProductionZip);

// Car Showroom Management (Settings, Brands, Models, Listings)
router.get('/showroom/settings', showroomCtrl.getSettingsAdmin);
router.put(
  '/showroom/settings',
  uploadShowroom.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'hero_image', maxCount: 1 },
  ]),
  showroomCtrl.updateSettingsAdmin
);

router.get('/showroom/brands', showroomCtrl.listBrandsAdmin);
router.post('/showroom/brands', showroomCtrl.createBrand);
router.put('/showroom/brands/:id', showroomCtrl.updateBrand);
router.delete('/showroom/brands/:id', showroomCtrl.deleteBrand);

router.post('/showroom/models', showroomCtrl.createModel);
router.put('/showroom/models/:id', showroomCtrl.updateModel);
router.delete('/showroom/models/:id', showroomCtrl.deleteModel);

router.get('/showroom/listings', showroomCtrl.listListingsAdmin);
router.post('/showroom/listings', uploadShowroom.single('image'), showroomCtrl.createListing);
router.put('/showroom/listings/:id', uploadShowroom.single('image'), showroomCtrl.updateListing);
router.delete('/showroom/listings/:id', showroomCtrl.deleteListing);

// ServiceAC Management (Overview, Settings, Services, Portfolios, Testimonials, Customers, Requests Report)
router.get('/serviceac/overview', serviceAcCtrl.getOverviewAdmin);
router.get('/serviceac/settings', serviceAcCtrl.getSettingsAdmin);
router.put(
  '/serviceac/settings',
  uploadServiceAc.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'hero_image', maxCount: 1 },
  ]),
  serviceAcCtrl.updateSettingsAdmin
);

router.get('/serviceac/services', serviceAcCtrl.listServicesAdmin);
router.post('/serviceac/services', uploadServiceAc.single('image'), serviceAcCtrl.createService);
router.put('/serviceac/services/:id', uploadServiceAc.single('image'), serviceAcCtrl.updateService);
router.delete('/serviceac/services/:id', serviceAcCtrl.deleteService);

router.get('/serviceac/portfolios', serviceAcCtrl.listPortfoliosAdmin);
router.post('/serviceac/portfolios', uploadServiceAc.single('image'), serviceAcCtrl.createPortfolio);
router.put('/serviceac/portfolios/:id', uploadServiceAc.single('image'), serviceAcCtrl.updatePortfolio);
router.delete('/serviceac/portfolios/:id', serviceAcCtrl.deletePortfolio);

router.get('/serviceac/testimonials', serviceAcCtrl.listTestimonialsAdmin);
router.post('/serviceac/testimonials', validate(serviceAcTestimonialSchema), serviceAcCtrl.createTestimonial);
router.put('/serviceac/testimonials/:id', validate(serviceAcTestimonialSchema), serviceAcCtrl.updateTestimonial);
router.delete('/serviceac/testimonials/:id', serviceAcCtrl.deleteTestimonial);

router.get('/serviceac/customers', serviceAcCtrl.listCustomersAdmin);
router.post('/serviceac/customers', validate(serviceAcCustomerSchema), serviceAcCtrl.createCustomer);
router.put('/serviceac/customers/:id', validate(serviceAcCustomerSchema), serviceAcCtrl.updateCustomer);
router.delete('/serviceac/customers/:id', serviceAcCtrl.deleteCustomer);

router.get('/serviceac/requests', serviceAcCtrl.listRequestsAdmin);
router.get('/serviceac/requests/export', serviceAcCtrl.exportRequestsCsv);
router.put('/serviceac/requests/:id', serviceAcCtrl.updateRequestAdmin);
router.delete('/serviceac/requests/:id', serviceAcCtrl.deleteRequestAdmin);

// EcomFlorist1 Owner Admin Management
router.use('/florist', floristReadyMiddleware);
router.get('/florist/overview', floristCtrl.adminOverview);
router.get('/florist/settings', floristCtrl.adminGetSettings);
router.put(
  '/florist/settings',
  uploadFlorist.fields([
    { name: 'store_logo', maxCount: 1 },
    { name: 'qris_image', maxCount: 1 },
    { name: 'about_image', maxCount: 1 },
    { name: 'hero_image', maxCount: 1 },
  ]),
  floristCtrl.adminUpdateSettings
);
router.get('/florist/products', floristCtrl.adminListProducts);
router.post('/florist/products/bulk-import', uploadFloristBulk.array('images', 150), floristCtrl.adminBulkImportProducts);
router.post('/florist/products', uploadFlorist.array('images', 6), floristCtrl.adminCreateProduct);
router.put('/florist/products/:id', uploadFlorist.array('images', 6), floristCtrl.adminUpdateProduct);
router.delete('/florist/products/:id', floristCtrl.adminDeleteProduct);
router.get('/florist/categories', floristCtrl.adminListCategories);
router.post('/florist/categories', uploadFlorist.single('image'), floristCtrl.adminCreateCategory);
router.delete('/florist/categories/:id', floristCtrl.adminDeleteCategory);
router.get('/florist/orders', floristCtrl.adminListOrders);
router.post('/florist/orders/:id/verify-payment', floristCtrl.adminVerifyPayment);
router.post('/florist/orders/:id/reject-payment', floristCtrl.adminRejectPayment);
router.put('/florist/orders/:id/status', floristCtrl.adminUpdateOrderStatus);
router.post('/florist/deliveries/:id/complete', uploadFlorist.single('delivery_photo'), floristCtrl.adminCompleteDelivery);
router.post('/florist/deliveries/:id/pre-photo', uploadFlorist.single('pre_delivery_photo'), floristCtrl.adminUploadPreDeliveryPhoto);
router.get('/florist/customers', floristCtrl.adminListCustomers);
router.get('/florist/calendar', floristCtrl.adminCalendar);
router.post('/florist/slots', floristCtrl.adminSaveSlot);
router.put('/florist/slots/:id', floristCtrl.adminSaveSlot);
router.post('/florist/blocked-dates', floristCtrl.adminBlockDate);
router.delete('/florist/blocked-dates/:id', floristCtrl.adminUnblockDate);
router.get('/florist/reports', floristCtrl.adminReports);
router.get('/florist/reports/export', floristCtrl.adminExportCsv);
router.get('/florist/testimonials', floristCtrl.adminListTestimonials);
router.post('/florist/testimonials', floristCtrl.adminCreateTestimonial);
router.put('/florist/testimonials/:id', floristCtrl.adminUpdateTestimonial);
router.delete('/florist/testimonials/:id', floristCtrl.adminDeleteTestimonial);
router.get('/florist/custom-menus', floristCtrl.adminListCustomMenus);
router.post('/florist/custom-menus', uploadFlorist.single('image'), floristCtrl.adminCreateCustomMenu);
router.put('/florist/custom-menus/:id', uploadFlorist.single('image'), floristCtrl.adminUpdateCustomMenu);
router.delete('/florist/custom-menus/:id', floristCtrl.adminDeleteCustomMenu);

module.exports = router;
