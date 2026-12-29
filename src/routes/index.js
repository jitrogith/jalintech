const express = require('express');
const { sequelize } = require('../models');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const createUploadMiddleware = require('../middleware/upload');
const { authLimiter, inquiryLimiter } = require('../middleware/rateLimiter');
const {
  loginSchema,
  changePasswordSchema,
  categorySchema,
  serviceSchema,
  pricingSchema,
  inquiryCreateSchema,
  inquiryUpdateSchema,
  serviceAcRequestSchema,
  serviceAcTrackSchema,
} = require('../validators/schemas');

const authCtrl = require('../controllers/authController');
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
const adminRoutes = require('./adminRoutes');

const router = express.Router();
const uploadTemplate = createUploadMiddleware('templates');
const uploadPortfolio = createUploadMiddleware('portfolio');
const uploadSettings = createUploadMiddleware('settings');
const uploadClientWebsite = createUploadMiddleware('client-websites');
const uploadFlorist = createUploadMiddleware('florist');

// Health check
router.get('/health', async (_req, res) => {
  try {
    await sequelize.authenticate();
    let templateCount = null;
    let tablesReady = false;
    try {
      const [rows] = await sequelize.query('SELECT COUNT(*) AS cnt FROM templates');
      templateCount = Number(rows?.[0]?.cnt ?? 0);
      tablesReady = true;
    } catch (tblErr) {
      return res.status(503).json({
        success: false,
        status: 'degraded',
        service: 'jalintech-digital-api',
        database: 'connected',
        tablesReady: false,
        message: tblErr.message,
      });
    }
    return res.json({
      success: true,
      status: 'healthy',
      service: 'jalintech-digital-api',
      database: 'connected',
      tablesReady,
      templateCount,
    });
  } catch (err) {
    return res.status(503).json({
      success: false,
      status: 'degraded',
      service: 'jalintech-digital-api',
      database: 'disconnected',
      message: err.message,
    });
  }
});

// Authentication
router.post('/auth/login', authLimiter, validate(loginSchema), authCtrl.login);
router.post('/auth/logout', authCtrl.logout);
router.get('/auth/me', authenticate, authCtrl.me);
router.put('/auth/change-password', authenticate, validate(changePasswordSchema), authCtrl.changePassword);

// Public read endpoints (published records only)
router.get('/templates', templateCtrl.listPublic);
router.get('/templates/:slug', templateCtrl.getBySlugPublic);
router.get('/categories', categoryCtrl.listPublic);
router.get('/services', serviceCtrl.listPublic);
router.get('/pricing', pricingCtrl.listPublic);
router.get('/portfolio', portfolioCtrl.listPublic);
router.get('/portfolio/:slug', portfolioCtrl.getBySlugPublic);
router.get('/settings', settingsCtrl.getSettings);
router.get('/client-websites', clientWebsiteCtrl.listPublic);
router.get('/client-websites/:subdomain', clientWebsiteCtrl.getBySubdomainPublic);
router.get('/showroom', showroomCtrl.getPublicShowroom);
router.get('/showroom/:subdomain', showroomCtrl.getPublicShowroom);
router.get('/serviceac', serviceAcCtrl.getPublicBundle);
router.get('/serviceac/:subdomain', serviceAcCtrl.getPublicBundle);

// EcomFlorist1 Public Storefront & Customer Auth / Orders
router.use('/florist', floristReadyMiddleware);
router.get('/florist/bundle', floristCtrl.getPublicBundle);
router.get('/florist/products', floristCtrl.listProducts);
router.get('/florist/products/:slug', floristCtrl.getProductBySlug);
router.get('/florist/slots', floristCtrl.getAvailableSlots);
router.post('/florist/auth/register', authLimiter, floristCtrl.customerRegister);
router.post('/florist/auth/login', authLimiter, floristCtrl.customerLogin);
router.post('/florist/auth/logout', floristCtrl.customerLogout);
router.get('/florist/auth/me', floristCtrl.customerMe);
router.post('/florist/orders', uploadFlorist.single('board_logo'), floristCtrl.placeOrder);
router.post('/florist/orders/track', authLimiter, floristCtrl.trackGuestOrder);
router.get('/florist/orders', floristCtrl.listCustomerOrders);
router.get('/florist/orders/:orderNumber', floristCtrl.getCustomerOrderDetail);
router.post('/florist/orders/:orderNumber/payment-proof', uploadFlorist.single('proof_image'), floristCtrl.uploadPaymentProof);
router.get('/florist/media/payment/:id', floristCtrl.streamPaymentMedia);
router.get('/florist/media/delivery/:id', floristCtrl.streamDeliveryMedia);
router.get('/florist/media/board-logo/:orderId', floristCtrl.streamBoardLogoMedia);
router.get('/florist/media/pre-delivery/:orderId', floristCtrl.streamPreDeliveryMedia);

// Public inquiry & serviceac booking/quotation submission
router.post('/inquiries', inquiryLimiter, validate(inquiryCreateSchema), inquiryCtrl.createPublic);
router.post('/serviceac/requests', inquiryLimiter, validate(serviceAcRequestSchema), serviceAcCtrl.createPublicRequest);
router.post('/serviceac/track', validate(serviceAcTrackSchema), serviceAcCtrl.trackConversionEvent);

// RESTful admin write aliases on top-level resource paths (always authenticated + authorized)
const adminRoles = ['super_admin', 'admin', 'editor'];
const deleteRoles = ['super_admin', 'admin'];

router.post(
  '/templates',
  authenticate,
  authorize(adminRoles),
  uploadTemplate.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'screenshots', maxCount: 6 },
  ]),
  templateCtrl.create
);
router.put(
  '/templates/:id',
  authenticate,
  authorize(adminRoles),
  uploadTemplate.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'screenshots', maxCount: 6 },
  ]),
  templateCtrl.update
);
router.delete('/templates/:id', authenticate, authorize(deleteRoles), templateCtrl.remove);

router.post('/categories', authenticate, authorize(adminRoles), validate(categorySchema), categoryCtrl.create);
router.put('/categories/:id', authenticate, authorize(adminRoles), validate(categorySchema), categoryCtrl.update);
router.delete('/categories/:id', authenticate, authorize(deleteRoles), categoryCtrl.remove);

router.post('/services', authenticate, authorize(adminRoles), validate(serviceSchema), serviceCtrl.create);
router.put('/services/:id', authenticate, authorize(adminRoles), validate(serviceSchema), serviceCtrl.update);
router.delete('/services/:id', authenticate, authorize(deleteRoles), serviceCtrl.remove);

router.post('/pricing', authenticate, authorize(adminRoles), validate(pricingSchema), pricingCtrl.create);
router.put('/pricing/:id', authenticate, authorize(adminRoles), validate(pricingSchema), pricingCtrl.update);
router.delete('/pricing/:id', authenticate, authorize(deleteRoles), pricingCtrl.remove);

router.post(
  '/portfolio',
  authenticate,
  authorize(adminRoles),
  uploadPortfolio.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'images', maxCount: 6 },
  ]),
  portfolioCtrl.create
);
router.put(
  '/portfolio/:id',
  authenticate,
  authorize(adminRoles),
  uploadPortfolio.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'images', maxCount: 6 },
  ]),
  portfolioCtrl.update
);
router.delete('/portfolio/:id', authenticate, authorize(deleteRoles), portfolioCtrl.remove);

router.get('/inquiries', authenticate, authorize(adminRoles), inquiryCtrl.listAdmin);
router.get('/inquiries/:id', authenticate, authorize(adminRoles), inquiryCtrl.getOneAdmin);
router.put('/inquiries/:id', authenticate, authorize(adminRoles), validate(inquiryUpdateSchema), inquiryCtrl.updateStatus);
router.delete('/inquiries/:id', authenticate, authorize(deleteRoles), inquiryCtrl.remove);

router.put('/settings', authenticate, authorize(deleteRoles), uploadSettings.single('logo'), settingsCtrl.updateSettings);

router.get('/client-websites-admin', authenticate, authorize(adminRoles), clientWebsiteCtrl.listAdmin);
router.post(
  '/client-websites',
  authenticate,
  authorize(adminRoles),
  uploadClientWebsite.single('logo'),
  clientWebsiteCtrl.create
);
router.put(
  '/client-websites/:id',
  authenticate,
  authorize(adminRoles),
  uploadClientWebsite.single('logo'),
  clientWebsiteCtrl.update
);
router.delete('/client-websites/:id', authenticate, authorize(deleteRoles), clientWebsiteCtrl.remove);

// Namespaced Admin Dashboard Routes
router.use('/admin', adminRoutes);

module.exports = router;
