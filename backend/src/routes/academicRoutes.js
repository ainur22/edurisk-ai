const express = require('express');

const {
    authenticate,
    authorize
} = require('../middleware/authMiddleware');

const {
    getStudents,
    getStudent,
    getDashboard
} = require('../controllers/academicController');

const {
    getMyAcademicData
} = require('../controllers/studentController');

const router = express.Router();

router.get(
    '/dashboard',
    authenticate,
    authorize('advisor'),
    getDashboard
);

router.get(
    '/students',
    authenticate,
    authorize('advisor'),
    getStudents
);

router.get(
    '/students/:id',
    authenticate,
    authorize('advisor'),
    getStudent
);

router.get(
    '/student/me',
    authenticate,
    authorize('student'),
    getMyAcademicData
);

module.exports = router;
