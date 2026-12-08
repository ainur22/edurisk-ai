const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                message: 'Авторизация қажет'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Қолжетімділікке рұқсат жоқ'
            });
        }

        next();
    };
};

module.exports = roleMiddleware;