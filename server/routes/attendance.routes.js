const router = require('express').Router();
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const {
  timeIn,
  timeOut,
  getLogs,
  getSummary,
  generateReport,
} = require('../controllers/attendance.controller');

// All attendance routes require authentication + student role
router.use(protect);
router.use(authorize('student'));

router.post('/time-in', timeIn);
router.put('/time-out', timeOut);
router.get('/logs', getLogs);
router.get('/summary', getSummary);
router.get('/report', generateReport);

module.exports = router;
