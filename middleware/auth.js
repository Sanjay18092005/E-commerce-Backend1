const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized at auth",
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
    if(!decoded.isActive){
      console.log(decoded);
console.log("isActive:", decoded.isActive);
console.log("type:", typeof decoded.isActive);
      return res.status(401).json({
      message: "user is Inactive",
    });
    }

    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid token at auth",
    });
  }
};

module.exports = auth;