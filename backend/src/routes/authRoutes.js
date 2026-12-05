const express = require('express');

const {
    register,
    login,
    getMe
} = require('../controllers/authController');

const {
    changePassword
} = require('../controllers/passwordController');

const {
    authenticate
} = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.patch('/password', authenticate, changePassword);

module.exports = router;
