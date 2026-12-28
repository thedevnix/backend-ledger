const User = require("../models/user.model");
const jwt = require("jsonwebtoken");

// ---------------------------------------------------------------------------
// REGISTRATION: validate the request, prevent duplicate emails, and create an account.
const register = async (req, res, next) => {
  // Read and validate the required registration fields.
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res.status(400).json({
      status: "failed",
      message: "Enter your name and email, and use a password with at least 8 characters.",
    });
  }

  // Prevent duplicate accounts, then create the user and return only public fields.
  try {
    const isExists = await User.findOne({ email: email.trim().toLowerCase() });

    if (isExists) {
      return res.status(409).json({
        status: "failed",
        message: "An account with this email already exists.",
      });
    }

    const user = await User.create({ name, email, password });

    return res.status(201).json({
      status: "success",
      message: "Account created successfully.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    // Handle duplicate-key and schema-validation errors with client-safe responses.
    if (error.code === 11000) {
      return res.status(409).json({
        status: "failed",
        message: "An account with this email already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        status: "failed",
        message: "Please check your registration details.",
        errors: Object.values(error.errors).map((validationError) => validationError.message),
      });
    }

    return next(error);
  }
};

// ---------------------------------------------------------------------------
// LOGIN: verify credentials, issue a JWT, and return the user's public details.
const login = async (req, res, next) => {
  // Require both credentials before querying the database.
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || !email.trim() || typeof password !== "string") {
    return res.status(400).json({
      status: "failed",
      message: "Enter both your email address and password.",
    });
  }

  // Load the password only for verification; reject missing users or invalid passwords.
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      status: "failed",
      message: "The email address or password is incorrect.",
    });
  }

  // Sign a one-day token for the verified user; fail explicitly if no secret is configured.
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return next(new Error("JWT_SECRET must be configured to issue authentication tokens."));
  }

  const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: "1d" });

  // Store the token in an HTTP-only cookie that expires with the JWT.
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });

  // Return the token and public details for the verified user.
  return res.status(201).json({
    status: "success",
    message: "You are now logged in.",
    token,
    tokenType: "Bearer",
    expiresIn: "1d",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
};

// Exposes the registration and login handlers to the auth routes.
module.exports = { register, login };
