const excelService = require('../services/excelService');

const uploadExcel = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Excel файлын таңдаңыз'
            });
        }

        const advisorId = req.user.id;

        const result = await excelService.importExcel(
            req.file.buffer,
            req.file.originalname,
            advisorId,
            req.body
        );

        res.status(200).json({
            message: 'Excel файлы сәтті жүктелді',
            ...result
        });

    } catch (error) {
        console.error('Excel import:', error.message);

        res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Excel файлын өңдеу кезінде қате шықты'
        });
    }
};

module.exports = {
    uploadExcel
};