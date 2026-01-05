import User from "../models/userModels.js";
import { validateEmail, validatePassword } from "../middleware/validate.js";
import {
  hashedPassword,
  comparePassword,
  hmacProcess,
} from "../middleware/hashing.js";
import jwt from "jsonwebtoken";
import transporter from "../config/sendMAil.js";

const createToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// Register a new user
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    if (!name) {
      return res.status(400).json({ message: "All field is requires" });
    }

    validateEmail(email);
    validatePassword(password);
    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }
    // Hash the password
    const hashedPass = await hashedPassword(password);

    // Create new user
    const newUser = new User({
      name,
      email,
      password: hashedPass,
    });
    await newUser.save();

    const token = createToken(newUser._id);

    res
      .cookie("token", token, {
        httpOnly: true,
        maxAge: 60 * 60 * 1000,
        sameSite: "lax",
      })
      .json({
        success: true,
        message: "registered successfully",
        token,
      });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// Login user

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    validateEmail(email);

    // Check if user exists
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    // Compare passwords
    const isMatch = await comparePassword(password, user.password);

    console.log(isMatch);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate JWT token

    const token = createToken(user._id);

    res
      .cookie("token", token, {
        httpOnly: true,
        maxAge: 60 * 60 * 1000,
        sameSite: "lax",
      })
      .json({
        success: true,
        message: "login Successfully",
        token, // useful for Thunder Client testing
      });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// Sign out user

export const logOutUser = (req, res) => {
  res.clearCookie("token");
  res
    .status(200)
    .json({ success: true, message: "User signed out successfully" });
};

export const sendVerificationCode = async (req, res) => {
  // Implementation for sending verification code
  const { email } = req.body;
  try {
    validateEmail(email);
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }
    // Generate and send verification code logic here

    if (existingUser.verified) {
      return res.status(400).json({ message: "User already verified" });
    }

    const verificationCode = Math.floor(1000 + Math.random() * 9000); // 4-digit code
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: existingUser.email,
      subject: "Email Verification Code",
      text: `Your verification code is ${verificationCode}. It is valid for 5 minutes.`,
    };
    let Info = await transporter.sendMail(mailOptions);

    if (Info.accepted[0] === existingUser.email) {
      const hashcodedValue = hmacProcess(
        verificationCode.toString(),
        process.env.HMAC_SECRET
      );
      existingUser.verificationCode = hashcodedValue;
      existingUser.verificationCodeValidation = Date.now() + 5 * 60 * 1000; // 5 minutes from now
      await existingUser.save();

      return res
        .status(200)
        .json({ message: "Verification code sent successfully" });
    }
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const verifyVerificationCode = async (req, res) => {
  const { email, verificationCode } = req.body;

  try {
    if (!verificationCode) {
      return res
        .status(400)
        .json({ message: "verification code are required" });
    }

    validateEmail(email);

    const user = await User.findOne({ email }).select(
      "+verificationCode +verificationCodeValidation"
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.verified) {
      return res.status(400).json({ message: "User already verified" });
    }

    if (!user.verificationCode || !user.verificationCodeValidation) {
      return res.status(400).json({
        message: "No verification code found. Please request a new one.",
      });
    }

    if (Date.now() > user.verificationCodeValidation) {
      return res.status(400).json({ message: "Verification code expired" });
    }
    const hashcodedValue = hmacProcess(
      verificationCode.toString(),
      process.env.HMAC_SECRET
    );

    if (hashcodedValue !== user.verificationCode) {
      return res.status(400).json({ message: "Invalid verification code" });
    }
    user.verified = true;
    user.verificationCode = undefined;
    user.verificationCodeValidation = undefined;
    await user.save();
    return res.status(200).json({ message: "Email verified successfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const passwordChange = async (req, res) => {
  const { userId } = req.user;

  const { oldPassword, newPassword } = req.body;

  try {
    const user = await User.findById(userId).select("+password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await comparePassword(oldPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    validatePassword(newPassword);

    const hashedPass = await hashedPassword(newPassword);
    user.password = hashedPass;
    await user.save();
    return res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const sendForgotPasswordCode = async (req, res) => {
  const { email } = req.body;

  try {
    validateEmail(email);

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.verified) {
      return res.status(400).json({ message: "User not verified" });
    }

    const forgotPasswordCode = Math.floor(1000 + Math.random() * 9000); // 4-digit code
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: user.email,
      subject: "Forgot Password Verification Code",
      text: `Your forgot password verification code is ${forgotPasswordCode}. It is valid for 5 minutes.`,
    };
    let Info = await transporter.sendMail(mailOptions);
    if (Info.accepted.length === 0) {
      return res
        .status(500)
        .json({ message: "Failed to send verification code" });
    }

    if (Info.accepted[0] === user.email) {
      const hashcodedValue = hmacProcess(
        forgotPasswordCode.toString(),
        process.env.HMAC_SECRET
      );
      user.forgotPasswordCode = hashcodedValue;
      user.forgotPasswordCodeValidation = Date.now() + 5 * 60 * 1000; // 5 minutes from now
      await user.save();
      return res
        .status(200)
        .json({ message: "Forgot password code sent successfully" });
    }
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const verifyForgotPasswordCode = async (req, res) => {
  const { email, forgotPasswordCode, newPassword } = req.body;
  try {
    if (!forgotPasswordCode || !newPassword) {
      return res
        .status(400)
        .json({ message: "Forgot password code and newPassword are required" });
    }

    validateEmail(email);
    validatePassword(newPassword);
    const user = await User.findOne({ email }).select(
      "+password +forgotPasswordCode +forgotPasswordCodeValidation"
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (!user.forgotPasswordCode || !user.forgotPasswordCodeValidation) {
      return res.status(400).json({
        message: "No forgot password code found. Please request a new one.",
      });
    }

    if (Date.now() > user.forgotPasswordCodeValidation) {
      return res.status(400).json({ message: "Forgot password code expired" });
    }
    const hashcodedValue = hmacProcess(
      forgotPasswordCode.toString(),
      process.env.HMAC_SECRET
    );

    if (hashcodedValue !== user.forgotPasswordCode) {
      return res.status(400).json({ message: "Invalid forgot password code" });
    }

    const hashedPass = await hashedPassword(newPassword);
    user.password = hashedPass;
    user.forgotPasswordCode = undefined;
    user.forgotPasswordCodeValidation = undefined;
    await user.save();
    return res
      .status(200)
      .json({ message: "Forgot password code verified successfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};
