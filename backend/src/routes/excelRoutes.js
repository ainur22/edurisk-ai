const express = require('express');
const multer = require('multer');

const {
    authenticate,
    authorize
} = require('../middleware/authMiddleware');

const excelController = require('../controllers/excelController');

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 100 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (/\.xlsx?$/i.test(file.originalname)) {
            cb(null, true);
        } else {
            cb(new Error('Тек .xls немесе .xlsx файл жүктеуге болады'));
        }
    }
});

router.post(
    '/upload',
    authenticate,
    authorize('advisor'),
    upload.single('file'),
    excelController.uploadExcel
);

router.post(
    '/inspect',
    authenticate,
    authorize('advisor'),
    upload.single('file'),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: 'Excel файлын таңдаңыз'
                });
            }

            const { inspectExcel } =
                require('../services/excelInspectService');

            const result = inspectExcel(req.file.buffer);

            res.json(result);

        } catch (error) {
            res.status(error.statusCode || 400).json({
                message: error.statusCode
                    ? error.message
                    : 'Excel файлын талдау мүмкін болмады'
            });
        }
    }
);

module.exports = router;



