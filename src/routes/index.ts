import { Router } from 'express';
import { authAdmin } from '../middlewares/authAdmin';
import { uploadImageMiddleware } from '../middlewares/uploadImage';
import { getAdminProfile, loginAdmin } from '../controllers/authController';
import {
  getVapidKey,
  subscribePush,
  testPush,
  unsubscribePush,
} from '../controllers/pushController';
import {
  adminCatalogHandlers,
  getAdminCatalog,
  getPublicCatalog,
  quoteOrder,
  uploadProductImage,
} from '../controllers/catalogController';
import {
  createOrder,
  getProductionSummary,
  getPublicOrderByCode,
  getSalesMetrics,
  listAdminOrders,
  mercadoPagoWebhook,
  updateAdminOrderStatus,
  updateAdminPaymentStatus,
} from '../controllers/orderController';

const router = Router();

// Healthcheck
router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Public catalog & orders
router.get('/catalog', getPublicCatalog);
router.post('/catalog/quote', quoteOrder);
router.post('/orders', createOrder);
router.get('/orders/by-code/:code', getPublicOrderByCode);
router.post('/webhooks/mercadopago', mercadoPagoWebhook);

// Admin authentication
router.post('/auth/login', loginAdmin);
router.get('/auth/me', authAdmin, getAdminProfile);

// Admin dynamic catalog
router.get('/admin/catalog', authAdmin, getAdminCatalog);
router.post(
  '/admin/upload-image',
  authAdmin,
  uploadImageMiddleware.single('image'),
  uploadProductImage
);

router.post('/admin/sizes', authAdmin, adminCatalogHandlers.createSize);
router.patch('/admin/sizes/:id', authAdmin, adminCatalogHandlers.updateSize);
router.delete('/admin/sizes/:id', authAdmin, adminCatalogHandlers.deleteSize);

router.post('/admin/cuts', authAdmin, adminCatalogHandlers.createCut);
router.patch('/admin/cuts/:id', authAdmin, adminCatalogHandlers.updateCut);
router.delete('/admin/cuts/:id', authAdmin, adminCatalogHandlers.deleteCut);

router.post(
  '/admin/board-configs',
  authAdmin,
  adminCatalogHandlers.createBoardConfig
);
router.patch(
  '/admin/board-configs/:id',
  authAdmin,
  adminCatalogHandlers.updateBoardConfig
);
router.delete(
  '/admin/board-configs/:id',
  authAdmin,
  adminCatalogHandlers.deleteBoardConfig
);

router.post(
  '/admin/flavor-categories',
  authAdmin,
  adminCatalogHandlers.createFlavorCategory
);
router.patch(
  '/admin/flavor-categories/:id',
  authAdmin,
  adminCatalogHandlers.updateFlavorCategory
);
router.delete(
  '/admin/flavor-categories/:id',
  authAdmin,
  adminCatalogHandlers.deleteFlavorCategory
);

router.post('/admin/flavors', authAdmin, adminCatalogHandlers.createFlavor);
router.patch('/admin/flavors/:id', authAdmin, adminCatalogHandlers.updateFlavor);
router.delete('/admin/flavors/:id', authAdmin, adminCatalogHandlers.deleteFlavor);

router.post(
  '/admin/quantity-tiers',
  authAdmin,
  adminCatalogHandlers.createQuantityTier
);
router.patch(
  '/admin/quantity-tiers/:id',
  authAdmin,
  adminCatalogHandlers.updateQuantityTier
);
router.delete(
  '/admin/quantity-tiers/:id',
  authAdmin,
  adminCatalogHandlers.deleteQuantityTier
);

router.post(
  '/admin/size-packs',
  authAdmin,
  adminCatalogHandlers.createSizePack
);
router.patch(
  '/admin/size-packs/:id',
  authAdmin,
  adminCatalogHandlers.updateSizePack
);
router.delete(
  '/admin/size-packs/:id',
  authAdmin,
  adminCatalogHandlers.deleteSizePack
);

router.post(
  '/admin/pack-prices',
  authAdmin,
  adminCatalogHandlers.upsertPackPrice
);
router.delete(
  '/admin/pack-prices/:id',
  authAdmin,
  adminCatalogHandlers.deletePackPrice
);

router.put('/admin/settings', authAdmin, adminCatalogHandlers.updateSettings);

// Admin orders, production & metrics
router.get('/admin/orders', authAdmin, listAdminOrders);
router.patch('/admin/orders/:id/status', authAdmin, updateAdminOrderStatus);
router.patch('/admin/orders/:id/payment', authAdmin, updateAdminPaymentStatus);
router.get('/admin/production-summary', authAdmin, getProductionSummary);
router.get('/admin/metrics', authAdmin, getSalesMetrics);

// Admin push notifications
router.get('/admin/push/public-key', authAdmin, getVapidKey);
router.post('/admin/push/subscribe', authAdmin, subscribePush);
router.post('/admin/push/unsubscribe', authAdmin, unsubscribePush);
router.post('/admin/push/test', authAdmin, testPush);

export default router;
