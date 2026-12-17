import crypto from 'crypto';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { validationResult } from 'express-validator';
import { sendEmail, isEmailConfigured } from '../config/email.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, email, password });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Request password reset email
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  // 🔒 SECURITY: Generic message (email enumeration prevention)
  const genericMessage =
    'If an account with that email exists, a password reset link has been sent.';

  try {
    const email = req.body.email.toLowerCase();
    const user = await User.findOne({ email });

    // Agar user exist nahi karta, tab bhi same response
    if (!user) {
      return res.status(200).json({ status: 'success', message: genericMessage });
    }

    // 1. Raw token generate karein (email mein yeh jayega)
    const resetToken = crypto.randomBytes(32).toString('hex');

    // 2. Token ko hash karke DB mein store karein (plain token kabhi DB mein nahi)
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    const expireMinutes = Number(process.env.RESET_PASSWORD_EXPIRE_MINUTES) || 15;

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = new Date(Date.now() + expireMinutes * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <body style="margin:0;padding:0;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;padding:40px 16px;">
          <tr>
            <td align="center">
              <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
                <tr>
                  <td style="background-color:#4f46e5;padding:28px 24px;text-align:center;">
                    <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;">TaskMaster Pro</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding:36px 32px;">
                    <h2 style="margin:0 0 12px;color:#0f172a;font-size:20px;">Reset your password</h2>
                    <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.6;">
                      We received a request to reset the password for your account. Click the button below to create a new password.
                      This link will expire in <strong>${expireMinutes} minutes</strong>.
                    </p>
                    <div style="text-align:center;margin:28px 0;">
                      <a href="${resetUrl}" style="display:inline-block;background-color:#4f46e5;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:bold;font-size:15px;">
                        Reset Password
                      </a>
                    </div>
                    <p style="margin:0 0 8px;color:#64748b;font-size:13px;">If the button doesn't work, copy and paste this link:</p>
                    <p style="margin:0 0 20px;word-break:break-all;color:#4f46e5;font-size:13px;">${resetUrl}</p>
                    <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.6;">
                      If you did not request this, you can safely ignore this email. Your password will remain unchanged.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:20px;text-align:center;background-color:#f8fafc;">
                    <p style="margin:0;color:#94a3b8;font-size:12px;">&copy; ${new Date().getFullYear()} TaskMaster Pro. All rights reserved.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const text = `Reset your TaskMaster Pro password using this link:\n${resetUrl}\n\nThis link expires in ${expireMinutes} minutes.\nIf you did not request this, ignore this email.`;

    // 🧪 DEV FALLBACK: SMTP configure nahi hai to console par link print karein
    if (!isEmailConfigured()) {
      if (process.env.NODE_ENV !== 'production') {
        console.log(
          `\n📧 [DEV MODE] SMTP not configured. Password reset URL for ${user.email}:\n${resetUrl}\n`
        );
      } else {
        console.error('❌ SMTP is not configured. Password reset email was not sent.');
      }
      return res.status(200).json({ status: 'success', message: genericMessage });
    }

    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset Your Password - TaskMaster Pro',
        html,
        text,
      });
    } catch (emailError) {
      console.error('❌ Password reset email failed:', emailError.message);

      // Email fail ho to token rollback karein
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      // 🔒 Enumeration prevention: email fail par bhi generic response
      return res.status(200).json({ status: 'success', message: genericMessage });
    }

    res.status(200).json({ status: 'success', message: genericMessage });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { token, password } = req.body;

  try {
    // Token ko hash karke DB mein match karein
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Token + expiry ek hi query mein check karein
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({
        status: 'fail',
        message:
          'Invalid or expired reset token. Please request a new password reset link.',
      });
    }

    // Naya password set karein (pre-save hook automatically hash karega)
    user.password = password;

    // 🔒 Token ko single-use banayein (use ke baad clear)
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({
      status: 'success',
      message:
        'Password reset successful. You can now login with your new password.',
    });
  } catch (error) {
    next(error);
  }
};