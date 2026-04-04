const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const { successResponse, errorResponse } = require("../utils/response");
const { validateRequired } = require("../utils/validate");

// REGISTER
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // ✅ Validation
    const error = validateRequired(["name", "email", "password"], req.body);
    if (error) return errorResponse(res, error, 400);

    // ✅ Check if user exists
    const existingUser = await pool.query(
      `SELECT id FROM users WHERE email = $1`,
      [email]
    );

    if (existingUser.rows.length > 0) {
      return errorResponse(res, "Email already registered", 400);
    }

    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role`,
      [name, email, hashedPassword, role || "learner"]
    );

    return successResponse(res, result.rows[0], "User registered", 201);

  } catch (err) {
    console.error(err);
    return errorResponse(res, "Server error");
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ✅ Validation
    const error = validateRequired(["email", "password"], req.body);
    if (error) return errorResponse(res, error, 400);

    const result = await pool.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return errorResponse(res, "User not found", 401);
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return errorResponse(res, "Invalid credentials", 401);
    }

    // ✅ FIX: Added name and email to the JWT Payload!
    const token = jwt.sign(
      { 
        id: user.id, 
        role: user.role, 
        name: user.name,     // <-- Added this
        email: user.email    // <-- Added this
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return successResponse(
      res,
      { token },
      "Login successful"
    );

  } catch (err) {
    console.error(err);
    return errorResponse(res, "Server error");
  }
};