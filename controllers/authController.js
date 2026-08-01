const asyncHandler = require('../utils/asyncHandler');
const businessService = require('../services/businessService');

const register = asyncHandler(async (req, res) => {
  const { businessName, email, password } = req.body;

  const result = await businessService.registerBusiness({ businessName, email, password });

  res.status(201).json({
    success: true,
    message: 'Business registered successfully',
    data: result,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await businessService.loginBusiness({ email, password });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result,
  });
});

module.exports = { register, login };
