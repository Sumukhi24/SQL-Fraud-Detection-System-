const router = require('express').Router();
const auth = require('../middleware/auth');

const a   = require('../controllers/authController');
const u   = require('../controllers/userController');
const ac  = require('../controllers/accountController');
const t   = require('../controllers/transactionController');
const fa  = require('../controllers/alertController');
const an  = require('../controllers/analyticsController');

// Auth
router.post('/auth/login', a.login);
router.post('/auth/logout', a.logout);
router.get('/auth/me', a.me);

// Protected
router.get   ('/users',          auth, u.list);
router.post  ('/users',          auth, u.create);
router.delete('/users/:id',      auth, u.remove);

router.get   ('/accounts',       auth, ac.list);
router.post  ('/accounts',       auth, ac.create);
router.patch ('/accounts/:id/status', auth, ac.setStatus);

router.get   ('/transactions',   auth, t.list);
router.post  ('/transactions',   auth, t.create);
router.delete('/transactions/:id', auth, t.remove);

router.get   ('/alerts',         auth, fa.list);
router.patch ('/alerts/:id/status', auth, fa.setStatus);

router.get   ('/analytics/summary', auth, an.summary);
router.get   ('/analytics/daily',   auth, an.daily);
router.get   ('/analytics/by-type', auth, an.byType);
router.get   ('/analytics/top-risk',auth, an.topRisk);

module.exports = router;
