const express = require('express');
const router = express.Router();

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');


// =======================
// SIGNUP
// =======================
router.post('/signup', async (req, res) => {
  try {

    const { username, email, password } = req.body;

    // hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // create verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // save user
    await User.create({
      username,
      email,
      password: hashedPassword,
      verificationToken
    });

    // verification link
    const verifyLink = `http://localhost:3000/api/auth/verify/${verificationToken}`;

    // send email
    await sendEmail(
      email,
      'Verify Your Account',
      `Click here to verify your account: ${verifyLink}`
    );

    res.json({
      message: 'Signup successful. Check your email to verify your account.'
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =======================
// VERIFY EMAIL
// =======================
router.get('/verify/:token', async (req, res) => {
  try {

    const user = await User.findOne({
      verificationToken: req.params.token
    });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid or expired token'
      });
    }

    user.isVerified = true;
    user.verificationToken = undefined;

    await user.save();

    res.json({
      message: 'Email verified successfully'
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =======================
// LOGIN
// =======================
router.post('/login', async (req, res) => {
  try {

    const { email, password } = req.body;

    // find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      });
    }

    // check verification
    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Please verify your email first'
      });
    }

    // check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: 'Wrong password'
      });
    }

    // generate JWT
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      message: 'Login successful',
      token
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;