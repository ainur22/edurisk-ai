const express = require('express');
const roleMiddleware = require('../middleware/roleMiddleware');

const {
    register,
    login,
    getMe
} = require('../controllers/authController');

const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Тіркелу
router.post('/register', register);

// Жүйеге кіру
router.post('/login', login);

// Жеке профиль
router.get('/me', authMiddleware, getMe);

// Эдвайзер рөлін тексеру
router.get(
    '/advisor-test',
    authMiddleware,
    roleMiddleware('advisor'),
    (req, res) => {
        res.json({
            message: 'Эдвайзерге рұқсат берілді'
        });
    }
);

// Студент рөлін тексеру
router.get(
    '/student-test',
    authMiddleware,
    roleMiddleware('student'),
    (req, res) => {
        res.json({
            message: 'Студентке рұқсат берілді'
        });
    }
);

module.exports = router;