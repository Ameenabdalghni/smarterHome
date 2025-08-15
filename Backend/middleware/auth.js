const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const Res = require("../utils/response"); 

const auth = asyncHandler(async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json(Res.error('Unauthorized'));
  }

  jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
    if (err) {
      return res.status(401).json(Res.error('Unauthorized'));
    }

    req.user = decoded; 
    next();
  });
});

module.exports = { auth };