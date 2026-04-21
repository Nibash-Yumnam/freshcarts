const jwt = require('jsonwebtoken');
const { getDb } = require('../db/database');

/**
 * Middleware: Verify JWT and attach user to request.
 */
function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const db = getDb();
        const user = db.get('users', u => u.id === decoded.userId);
        if (!user) return res.status(401).json({ error: 'User account not found.' });
        const { password: _pwd, ...safeUser } = user;
        req.user = safeUser;
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError')
            return res.status(401).json({ error: 'Session expired. Please log in again.' });
        return res.status(401).json({ error: 'Invalid token. Please log in again.' });
    }
}

/**
 * Middleware: Require admin role.
 */
function requireAdmin(req, res, next) {
    if (req.user?.role !== 'admin')
        return res.status(403).json({ error: 'Forbidden: admin access required.' });
    next();
}

/**
 * Sign a JWT token for the given user.
 */
function signToken(user) {
    return jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
}

module.exports = { authenticate, requireAdmin, signToken };
