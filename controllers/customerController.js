const asyncHandler = require("../utils/asyncHandler");
const customerService = require("../services/customerService");

const createCustomer = asyncHandler(async (req, res) => {
  const { businessId } = req.business;
  const { customerName, whatsappNumber, saleAmount } = req.body;

  const customer = await customerService.createCustomer({
    businessId,
    customerName,
    whatsappNumber,
    saleAmount,
  });

  res.status(201).json({
    success: true,
    message: "Customer created successfully",
    data: customer,
  });
});

const getCustomers = asyncHandler(async (req, res) => {
  const { businessId } = req.business;
  const { status } = req.query;

  const validStatuses = ["pending", "sent", "cancelled"];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status filter. Must be one of: ${validStatuses.join(", ")}`,
    });
  }

  const customers = await customerService.listCustomers({ businessId, status });

  return res.status(200).json({
    success: true,
    data: customers,
  });
});

const cancelCustomer = asyncHandler(async (req, res) => {
  const { businessId } = req.business;
  const { id } = req.params;

  const customer = await customerService.cancelCustomer({
    businessId,
    customerId: id,
  });

  res.status(200).json({
    success: true,
    message: "Customer cancelled successfully",
    data: customer,
  });
});

const getStats = asyncHandler(async (req, res) => {
  console.log("REQ BUSINESS:", req.business);

  const { businessId } = req.business;

  const stats = await customerService.getStats({ businessId });

  res.status(200).json({
    success: true,
    data: stats,
  });
});

module.exports = { createCustomer, getCustomers, cancelCustomer, getStats };
