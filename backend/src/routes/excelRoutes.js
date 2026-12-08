const express = require('express');
const multer = require('multer');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const excelController = require('../controllers/excelController');

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.originalname.toLowerCase().endsWith('.xlsx')) {
            cb(null, true);
        } else {
            cb(new Error('Тек .xlsx файл жүктеуге болады'));
        }
    }
});

router.post(
    '/upload',
    authMiddleware,
    roleMiddleware('advisor'),
    upload.single('file'),
    excelController.uploadExcel
);

module.exports = router;