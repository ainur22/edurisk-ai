const express = require('express');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const journalController = require('../controllers/journalController');

const router = express.Router();

// Тек эдвайзерге рұқсат беру
router.use(authMiddleware);
router.use(roleMiddleware('advisor'));

// Пәндер
router.get('/subjects', journalController.getSubjects);

// Бағалар
router.get('/grades', journalController.getGrades);
router.post('/grades', journalController.addGrade);
router.patch('/grades/:id', journalController.updateGrade);
router.delete('/grades/:id', journalController.deleteGrade);

// Сабаққа қатысу
router.get('/attendance', journalController.getAttendance);
router.post('/attendance', journalController.addAttendance);
router.patch('/attendance/:id', journalController.updateAttendance);

module.exports = router;