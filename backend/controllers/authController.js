const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Order = require('../models/Order');

// ── Token helpers ──────────────────────────────────────────
const generateAccessToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '15m' });
};

const generateRefreshToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + '_refresh', { expiresIn: '7d' });
};

// ── Validation helpers ─────────────────────────────────────
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// ── Register ───────────────────────────────────────────────
// @route POST /api/auth/register
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please fill in all fields' });
        }
        if (!isValidEmail(email)) {
            return res.status(400).json({ message: 'Please enter a valid email address' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'An account with this email already exists' });
        }

        const user = await User.create({ name, email, password });

        // Generate tokens
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // Store refresh token
        user.refreshTokens.push({ token: crypto.createHash('sha256').update(refreshToken).digest('hex') });
        await user.save({ validateBeforeSave: false });

        // Set refresh token cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            address: user.address,
            wishlist: user.wishlist,
            token: accessToken,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Login ──────────────────────────────────────────────────
// @route POST /api/auth/login
const login = async (req, res) => {
    try {
        const { email, password, rememberMe } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please enter email and password' });
        }

        const user = await User.findOne({ email });
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // Store refresh token (hash it)
        user.refreshTokens.push({ token: crypto.createHash('sha256').update(refreshToken).digest('hex') });
        // Keep only last 5 refresh tokens
        if (user.refreshTokens.length > 5) {
            user.refreshTokens = user.refreshTokens.slice(-5);
        }
        await user.save({ validateBeforeSave: false });

        const cookieMaxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: cookieMaxAge,
        });

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            address: user.address,
            wishlist: user.wishlist,
            token: accessToken,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Logout ─────────────────────────────────────────────────
// @route POST /api/auth/logout
const logout = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        if (refreshToken) {
            const hashedToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
            // Remove this refresh token from user's stored tokens
            await User.updateMany({}, { $pull: { refreshTokens: { token: hashedToken } } });
        }
        res.clearCookie('refreshToken', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' });
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Refresh Token ──────────────────────────────────────────
// @route POST /api/auth/refresh
const refreshTokenHandler = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        if (!refreshToken) {
            return res.status(401).json({ message: 'No refresh token' });
        }

        // Verify JWT
        let decoded;
        try {
            decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + '_refresh');
        } catch {
            res.clearCookie('refreshToken');
            return res.status(401).json({ message: 'Invalid refresh token' });
        }

        // Check if token exists in DB
        const hashedToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
        const user = await User.findOne({
            _id: decoded.id,
            'refreshTokens.token': hashedToken,
        });

        if (!user) {
            res.clearCookie('refreshToken');
            return res.status(401).json({ message: 'Refresh token not found' });
        }

        // Issue new access token
        const newAccessToken = generateAccessToken(user._id);

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            address: user.address,
            wishlist: user.wishlist,
            token: newAccessToken,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Get Profile ────────────────────────────────────────────
// @route GET /api/auth/me
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select('-password -refreshTokens -resetPasswordToken -resetPasswordExpires')
            .populate('wishlist', 'name slug price compareAtPrice images stock');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Update Profile ─────────────────────────────────────────
// @route PUT /api/auth/profile
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const { name, phone, address, currentPassword, newPassword } = req.body;

        if (name) user.name = name;
        if (phone !== undefined) user.phone = phone;
        if (address) {
            user.address = {
                address: address.address || user.address.address,
                city: address.city || user.address.city,
                postalCode: address.postalCode || user.address.postalCode,
                district: address.district || user.address.district,
            };
        }

        // Password change
        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ message: 'Current password is required to change password' });
            }
            const isMatch = await user.matchPassword(currentPassword);
            if (!isMatch) {
                return res.status(400).json({ message: 'Current password is incorrect' });
            }
            if (newPassword.length < 6) {
                return res.status(400).json({ message: 'New password must be at least 6 characters' });
            }
            user.password = newPassword;
        }

        const updated = await user.save();
        res.json({
            _id: updated._id,
            name: updated.name,
            email: updated.email,
            role: updated.role,
            phone: updated.phone,
            address: updated.address,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Forgot Password ────────────────────────────────────────
// @route POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Please enter your email address' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            // Don't reveal whether email exists
            return res.json({ message: 'If an account with that email exists, a reset link has been sent.' });
        }

        const resetToken = user.generateResetToken();
        await user.save({ validateBeforeSave: false });

        // In production, send email. For dev, log the URL.
        const resetUrl = `${req.protocol}://${req.get('host').replace('5000', '3000')}/reset-password/${resetToken}`;
        console.log(`\n🔑 Password Reset Link for ${email}:\n${resetUrl}\n`);

        res.json({ message: 'If an account with that email exists, a reset link has been sent.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Reset Password ─────────────────────────────────────────
// @route POST /api/auth/reset-password
const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        if (!token || !password) {
            return res.status(400).json({ message: 'Token and new password are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired reset token' });
        }

        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        user.refreshTokens = []; // Invalidate all sessions
        await user.save();

        res.json({ message: 'Password has been reset successfully. Please login with your new password.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Get My Orders ──────────────────────────────────────────
// @route GET /api/auth/orders
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            $or: [
                { user: req.user._id },
                { customerEmail: req.user.email },
            ],
        }).sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Add to Wishlist ────────────────────────────────────────
// @route POST /api/auth/wishlist
const addToWishlist = async (req, res) => {
    try {
        const { productId } = req.body;
        if (!productId) {
            return res.status(400).json({ message: 'Product ID is required' });
        }

        const user = await User.findById(req.user._id);
        if (user.wishlist.includes(productId)) {
            return res.status(400).json({ message: 'Product already in wishlist' });
        }

        user.wishlist.push(productId);
        await user.save({ validateBeforeSave: false });

        const populated = await User.findById(user._id)
            .select('wishlist')
            .populate('wishlist', 'name slug price compareAtPrice images stock');

        res.json(populated.wishlist);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── Remove from Wishlist ───────────────────────────────────
// @route DELETE /api/auth/wishlist/:productId
const removeFromWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        user.wishlist = user.wishlist.filter(id => id.toString() !== req.params.productId);
        await user.save({ validateBeforeSave: false });

        const populated = await User.findById(user._id)
            .select('wishlist')
            .populate('wishlist', 'name slug price compareAtPrice images stock');

        res.json(populated.wishlist);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    register,
    login,
    logout,
    refreshToken: refreshTokenHandler,
    getProfile,
    updateProfile,
    forgotPassword,
    resetPassword,
    getMyOrders,
    addToWishlist,
    removeFromWishlist,
};
