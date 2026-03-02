const router = require('express').Router();
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const {
  getStudents,
  getStudentLogs,
  getOverview,
  generateStudentReport,
} = require('../controllers/admin.controller');

// All admin routes require authentication + admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/students', getStudents);
router.get('/students/:id/logs', getStudentLogs);
router.get('/overview', getOverview);
router.get('/report/:id', generateStudentReport);

module.exports = router;
