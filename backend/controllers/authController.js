const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, agencyCode } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      agencyCode,
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    res.status(200).json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const nodemailer = require('nodemailer');

// @desc    Send OTP to email using dynamic ethereal SMTP transport
// @route   POST /api/auth/send-otp
// @access  Public
const sendOtpEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email address is required' });
    }

    // Check if the user is already registered in MongoDB and block early
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'This email address is already registered.' });
    }

    // Generate a secure 6-digit OTP code dynamically
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    let transporter;
    let isGmail = false;
    let previewUrl = null;

    // Support Gmail App Passwords configuration if loaded in backend/.env
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      isGmail = true;
    } else {
      // Create a dynamic Nodemailer test account (Ethereal Mail) on-the-fly
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
    }

    // Send a beautifully styled HTML email containing the OTP
    const mailOptions = {
      from: isGmail ? `"${process.env.EMAIL_USER}" <${process.env.EMAIL_USER}>` : '"LIC Premium Tracker Admin" <no-reply@lictracker.com>',
      to: email,
      subject: '🔑 Your LIC CRM Agent Registration OTP Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
          <div style="background-color: #3b82f6; padding: 24px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px;">LIC Premium Management CRM</h1>
          </div>
          <div style="padding: 32px; background-color: white; color: #374151;">
            <p style="font-size: 16px; margin-top: 0;">Dear Agent,</p>
            <p style="font-size: 14px; line-height: 1.5; color: #4b5563;">Thank you for registering your workspace account. To complete your identity verification, please enter the secure One-Time Password (OTP) shown below in the signup form:</p>
            
            <div style="text-align: center; margin: 32px 0;">
              <span style="font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 6px; background-color: #eff6ff; color: #1d4ed8; padding: 12px 24px; border-radius: 12px; border: 1px solid #bfdbfe; box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06);">${otpCode}</span>
            </div>

            <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 32px;">This code is valid for 15 minutes. Please do not share this OTP with anyone.</p>
          </div>
          <div style="background-color: #f9fafb; padding: 16px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #f3f4f6;">
            © 2026 LIC Premium CRM System. All rights reserved.
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    
    if (!isGmail) {
      previewUrl = nodemailer.getTestMessageUrl(info);
    }

    res.status(200).json({
      success: true,
      otp: otpCode,
      isGmail,
      previewUrl
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  sendOtpEmail
};
