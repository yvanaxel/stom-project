const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const logActivity = require("../utils/logger")
const cookieParser = require("cookie-parser");
cookieParser();

const sendEmail = require("../utils/sendEmail");
const path = require("path");
const baseUrl = "https://linkfy-limas.web.app";

// authController.js - getCurrentUser
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("businesses");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      user,
      hasBusinesses: user.businesses.length > 0,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Register User
const registerUser = async (req, res) => {
  const { firstName, lastName, username, email, password, phone } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    //Hashing the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const user = new User({
      firstName,
      lastName,
      username,
      email,
      password: hashedPassword,
      phone,
    });
    await user.save();

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 60 * 60 * 1000,
      })
      .status(200)
      .json({
        message: "Login successful",
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
        },
      });
  } catch (error) {
    console.log(
      "Internal server error while trying to process register. ",
      error
    );
    res.status(500).json({ message: "Server error" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body; // Destructure properly

    // Find user by email (string)
    const user = await User.findOne({ email: email }); // Explicitly use email string

    if (!user) {
      return res.status(400).json({ message: "No account with provided data." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Wrong password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 1000 * 60 * 60 * 24 * 365,
      path: "/"
    });

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
    return user
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const requestPasswordReset = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "Email not found" });

    const token = user.generateResetToken();
    await user.save();

    const resetLink = `${baseUrl}/reset-password/${token}`;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset | LIMAS</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #374151;
            background-color: #f9fafb;
            margin: 0;
            padding: 0;
        }
        
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        
        .header {
            text-align: center;
            padding: 30px 0 20px;
        }
        
        .logo {
            display: inline-flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
        }
        
        .logo-box {
            width: 48px;
            height: 48px;
            background-color: #4f46e5;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: 600;
            font-size: 20px;
        }
        
        .logo-text {
            font-size: 20px;
            font-weight: 600;
            color: #111827;
            text-align: center;
        }
        
        .email-title {
            font-size: 24px;
            font-weight: 600;
            color: #111827;
            margin: 0 0 10px;
        }
        
        .email-subtitle {
            color: #6b7280;
            margin: 0 0 30px;
            font-size: 16px;
        }
        
        .card {
            background-color: white;
            border-radius: 12px;
            padding: 32px;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        
        .content {
            margin-bottom: 30px;
        }
            a{
              color: white;
            }
        
        .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #4f46e5;
            color: white;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 500;
            transition: all 0.2s ease;
            margin: 20px 0;
        }
        
        .btn:hover {
            background-color: #4338ca;
            transform: translateY(-1px);
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .footer {
            text-align: center;
            padding: 20px 0;
            color: #9ca3af;
            font-size: 14px;
        }
        
        .divider {
            height: 1px;
            background-color: #e5e7eb;
            margin: 24px 0;
        }
        
        .support {
            font-size: 14px;
            color: #6b7280;
            margin-top: 24px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">
                <div class="logo-box">LF</div>
                <div class="logo-text">LinkFy Connect</div>
            </div>
            <h1 class="email-title">Password Reset</h1>
            <p class="email-subtitle">We received a request to reset your LIMAS password</p>
        </div>
        
        <div class="card">
            <div class="content">
                <p>Hello, ${user.firstName} ${user.lastName}</p>
                <p>You recently requested to reset your password for your LIMAS account. Click the button below to reset it.</p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetLink}" class="btn" style="color:white">Reset Password</a>
                </div>
                
                <p>This password reset link will expire in 24 hours. If you didn't request a password reset, you can safely ignore this email.</p>
                
                <div class="divider"></div>
                
                <p class="support">If you're having trouble with the button above, copy and paste this link into your browser:</p>
                <p style="word-break: break-all; font-size: 13px; color: #4f46e5;">${resetLink}</p>
            </div>
        </div>
        
        <div class="footer">
            <p>© ${new Date().getFullYear()} LinkFy Connect. All rights reserved.</p>
            <p>If you didn't request this email, please <a href="mailto:support@linkfyconnect.com" style="color: #4f46e5;">contact our support team</a>.</p>
        </div>
    </div>
</body>
</html>
    `;

    await sendEmail(user.email, "Reset Your Password", html);

    res.status(200).json({ message: "Reset link sent to your email address" });
  } catch (error) {
    console.error("Reset request error:", error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

const resetPasswordWithToken = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }, // still valid
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const hashed = await bcrypt.hash(password, 12);
    user.password = hashed;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({ message: "Password reset successful" });
  } catch (err) {
    console.error("Reset error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const logoutUser = (req, res) => {
  res
    .clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/"
    })
    .status(200)
    .json({ message: "Logged out successfully" });
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  requestPasswordReset,
  resetPasswordWithToken,
  logoutUser,
};
