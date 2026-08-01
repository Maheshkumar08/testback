const supabase = require("../config/supabase");
const { AppError } = require("../middleware/errorHandler");

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

async function createCustomer({
  businessId,
  customerName,
  whatsappNumber,
  saleAmount,
}) {
  const scheduledTime = new Date(Date.now() + TWO_HOURS_MS).toISOString();

  const { data, error } = await supabase
    .from("customers")
    .insert([
      {
        business_id: businessId,
        name: customerName, // ✅ change
        whatsapp_number: whatsappNumber,
        sale_amount: saleAmount,
        status: "pending",
        scheduled_time: scheduledTime,
      },
    ])
    .select()
    .single();

  if (error) {
    console.log(error); // important
    throw error;
  }

  return data;
}

async function listCustomers({ businessId, status }) {
  let query = supabase
    .from("customers")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;

  if (error) {
    throw new AppError("Failed to fetch customers", 500);
  }

  const now = Date.now();

  return data.map((customer) => {
    const scheduledMs = new Date(customer.scheduled_time).getTime();
    const minutesRemaining =
      customer.status === "pending"
        ? Math.max(0, Math.round((scheduledMs - now) / 60000))
        : 0;

    return { ...customer, minutes_remaining: minutesRemaining };
  });
}

async function cancelCustomer({ businessId, customerId }) {
  const { data: customer, error: fetchError } = await supabase
    .from("customers")
    .select("id, business_id, status")
    .eq("id", customerId)
    .maybeSingle();

  if (fetchError) {
    throw new AppError("Failed to fetch customer", 500);
  }

  if (!customer) {
    throw new AppError("Customer not found", 404);
  }

  if (customer.business_id !== businessId) {
    throw new AppError(
      "You do not have permission to modify this customer",
      403,
    );
  }

  if (customer.status === "sent") {
    throw new AppError(
      "Cannot cancel a customer whose message has already been sent",
      400,
    );
  }

  if (customer.status === "cancelled") {
    throw new AppError("Customer is already cancelled", 400);
  }

  const { data: updated, error: updateError } = await supabase
    .from("customers")
    .update({
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
    })
    .eq("id", customerId)
    .select("*")
    .single();

  if (updateError) {
    throw new AppError("Failed to cancel customer", 500);
  }

  return updated;
}

/**
 * Stats are computed entirely in Postgres via the get_business_stats RPC
 * function (see sql/schema.sql), never in JavaScript.
 */
async function getStats({ businessId }) {
  const { data, error } = await supabase
    .from("customers")
    .select("status,sale_amount")
    .eq("business_id", businessId);

  if (error) {
    console.log(error);
    throw error;
  }

  const total = data.length;
  const pending = data.filter((c) => c.status === "pending").length;
  const sent = data.filter((c) => c.status === "sent").length;
  const cancelled = data.filter((c) => c.status === "cancelled").length;

  const totalSales = data.reduce((sum, c) => sum + Number(c.sale_amount), 0);

  return {
    total_customers_this_month: total,
    pending,
    sent,
    cancelled,
    total_sale_amount_this_month: totalSales,
    average_sale_amount: total ? Number((totalSales / total).toFixed(2)) : 0,
  };
}

module.exports = { createCustomer, listCustomers, cancelCustomer, getStats };
