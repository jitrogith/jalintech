const express = require('express');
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

const router = express.Router();

const uploadTemplate = createUploadMiddleware('templates');
const uploadPortfolio = createUploadMiddleware('portfolio');
const uploadSettings = createUploadMiddleware('settings');
const uploadClientWebsite = createUploadMiddleware('client-websites');
const uploadShowroom = createUploadMiddleware('showroom');

router.use(authenticate);
router.use(authorize(['super_admin', 'admin', 'editor']));

// Dashboard Overview
router.get('/dashboard', dashboardCtrl.getOverview);

// Templates CRUD
router.get('/templates', templateCtrl.listAdmin);
router.post(
  '/templates',
  uploadTemplate.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'screenshots', maxCount: 6 },
  ]),
  templateCtrl.create
);
router.put(
  '/templates/:id',
  uploadTemplate.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'screenshots', maxCount: 6 },
  ]),
  templateCtrl.update
);
router.delete('/templates/:id/screenshots/:imageId', authorize(['super_admin', 'admin']), templateCtrl.removeScreenshot);
router.delete('/templates/:id', authorize(['super_admin', 'admin']), templateCtrl.remove);

// Categories CRUD
router.get('/categories', categoryCtrl.listAdmin);
router.post('/categories', validate(categorySchema), categoryCtrl.create);
router.put('/categories/:id', validate(categorySchema), categoryCtrl.update);
router.delete('/categories/:id', authorize(['super_admin', 'admin']), categoryCtrl.remove);

// Services CRUD
router.get('/services', serviceCtrl.listAdmin);
router.post('/services', validate(serviceSchema), serviceCtrl.create);
router.put('/services/:id', validate(serviceSchema), serviceCtrl.update);
router.delete('/services/:id', authorize(['super_admin', 'admin']), serviceCtrl.remove);

// Pricing CRUD
router.get('/pricing', pricingCtrl.listAdmin);
router.post('/pricing', validate(pricingSchema), pricingCtrl.create);
router.put('/pricing/:id', validate(pricingSchema), pricingCtrl.update);
router.delete('/pricing/:id', authorize(['super_admin', 'admin']), pricingCtrl.remove);

// Portfolio CRUD
router.get('/portfolio', portfolioCtrl.listAdmin);
router.post(
  '/portfolio',
  uploadPortfolio.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'images', maxCount: 6 },
  ]),
  portfolioCtrl.create
);
router.put(
  '/portfolio/:id',
  uploadPortfolio.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'images', maxCount: 6 },
  ]),
  portfolioCtrl.update
);
router.delete('/portfolio/:id', authorize(['super_admin', 'admin']), portfolioCtrl.remove);

// Inquiries Management
router.get('/inquiries', inquiryCtrl.listAdmin);
router.get('/inquiries/:id', inquiryCtrl.getOneAdmin);
router.put('/inquiries/:id', validate(inquiryUpdateSchema), inquiryCtrl.updateStatus);
router.post('/inquiries/:id/notes', validate(inquiryNoteSchema), inquiryCtrl.addNote);
router.delete('/inquiries/:id', authorize(['super_admin', 'admin']), inquiryCtrl.remove);

// Website Settings
router.get('/settings', settingsCtrl.getSettings);
router.put('/settings', authorize(['super_admin', 'admin']), uploadSettings.single('logo'), settingsCtrl.updateSettings);

// Client Websites Builder CRUD
router.get('/client-websites', clientWebsiteCtrl.listAdmin);
router.post('/client-websites', uploadClientWebsite.single('logo'), clientWebsiteCtrl.create);
router.put('/client-websites/:id', uploadClientWebsite.single('logo'), clientWebsiteCtrl.update);
router.delete('/client-websites/:id', authorize(['super_admin', 'admin']), clientWebsiteCtrl.remove);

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
router.delete('/showroom/brands/:id', authorize(['super_admin', 'admin']), showroomCtrl.deleteBrand);

router.post('/showroom/models', showroomCtrl.createModel);
router.put('/showroom/models/:id', showroomCtrl.updateModel);
router.delete('/showroom/models/:id', authorize(['super_admin', 'admin']), showroomCtrl.deleteModel);

router.get('/showroom/listings', showroomCtrl.listListingsAdmin);
router.post('/showroom/listings', uploadShowroom.single('image'), showroomCtrl.createListing);
router.put('/showroom/listings/:id', uploadShowroom.single('image'), showroomCtrl.updateListing);
router.delete('/showroom/listings/:id', authorize(['super_admin', 'admin']), showroomCtrl.deleteListing);

module.exports = router;
