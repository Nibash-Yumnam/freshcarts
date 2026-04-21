const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { getDb } = require('../db/database');
const { authenticate, signToken } = require('../middleware/auth');

// ─── POST /api/auth/register ───────────────────────────────────────────────────
router.post('/register', async (req, res, next) => {
    try {
        const { name, email, password, phone, address } = req.body;

        if (!name || !email || !password)
            return res.status(400).json({ error: 'Name, email, and password are required.' });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            return res.status(400).json({ error: 'Please provide a valid email address.' });
        if (password.length < 6)
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });

        const db = getDb();
        const existing = db.get('users', u => u.email === email.toLowerCase());
        if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

        const hashedPassword = await bcrypt.hash(password, 12);
        const newUser = db.insert('users', {
            name: name.trim(),
            email: email.toLowerCase(),
            password: hashedPassword,
            phone: phone || null,
            address: address || null,
            role: 'customer',
            created_at: new Date().toISOString()
        });

        const token = signToken(newUser);
        const { password: _pwd, ...safeUser } = newUser;
        res.status(201).json({ message: 'Account created successfully.', token, user: safeUser });
    } catch (err) {
        next(err);
    }
});

// ─── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password)
            return res.status(400).json({ error: 'Email and password are required.' });

        const db = getDb();
        const user = db.get('users', u => u.email === email.toLowerCase());
        if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return res.status(401).json({ error: 'Invalid email or password.' });

        const token = signToken(user);
        const { password: _pwd, ...safeUser } = user;
        res.json({ message: 'Login successful.', token, user: safeUser });
    } catch (err) {
        next(err);
    }
});

// ─── GET /api/auth/user ────────────────────────────────────────────────────────
router.get('/user', authenticate, (req, res) => {
    const db = getDb();
    const user = db.get('users', u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    const { password: _pwd, ...safeUser } = user;
    res.json({ user: safeUser });
});

// ─── PATCH /api/auth/user ──────────────────────────────────────────────────────
router.patch('/user', authenticate, (req, res, next) => {
    try {
        const { name, phone, address } = req.body;
        const db = getDb();
        const changes = {};
        if (name)    changes.name = name;
        if (phone)   changes.phone = phone;
        if (address) changes.address = address;
        db.update('users', u => u.id === req.user.id, changes);
        const updated = db.get('users', u => u.id === req.user.id);
        const { password: _pwd, ...safeUser } = updated;
        res.json({ message: 'Profile updated.', user: safeUser });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
