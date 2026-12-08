const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Авторизация қажет'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Токен жарамсыз немесе мерзімі аяқталған'
        });
    }
};

module.exports = authMiddleware;