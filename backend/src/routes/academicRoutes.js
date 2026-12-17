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
    getMyAcademicData,
    updateTargetGpa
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

router.patch(
    '/student/me/target-gpa',
    authenticate,
    authorize('student'),
    updateTargetGpa
);

module.exports = router;

