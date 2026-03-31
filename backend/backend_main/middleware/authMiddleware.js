const jwt = require("jsonwebtoken");

/**
 * Auth Middleware
 * Checks for token in Headers OR Cookies
 */
exports.auth = (req, res, next) => {
  try {
    // 1. Try to get token from Header (Bearer token)
    let token = req.headers.authorization?.split(" ")[1];

    // 2. Fallback: Try to get token from Cookies (if you use cookie-parser)
    if (!token && req.cookies) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. No token found."
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user payload to request object
    req.user = decoded;
    
    next();
  } catch (err) {
    console.error("JWT Verification Error:", err.message);
    return res.status(401).json({
      success: false,
      message: "Session expired or invalid token."
    });
  }
};

/**
 * Role-Based Authorization
 * Specifically for Instructor access
 */
exports.requireInstructor = (req, res, next) => {
  // Ensure auth middleware was called first
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized"
    });
  }

  if (req.user.role !== "instructor") {
    return res.status(403).json({
      success: false,
      message: `Access denied. Role '${req.user.role}' is not authorized.`
    });
  }
  
  next();
};