/**
 * WhatsApp messaging utility.
 * In production this would integrate with the WhatsApp Business API
 * (e.g. Twilio, Meta Cloud API). For now it prints the message that
 * would be sent, so the cron job flow can be demonstrated end to end.
 */
function sendWhatsAppMessage(customer) {
  const message = `Hi ${customer.customer_name || 'there'}, thank you for your purchase of ₹${customer.sale_amount}! We'd love to hear your feedback. Please reply to this message with your review.`;

  // eslint-disable-next-line no-console
  console.log('--- WhatsApp Message ---');
  // eslint-disable-next-line no-console
  console.log(`To: +91${customer.whatsapp_number}`);
  // eslint-disable-next-line no-console
  console.log(`Message: ${message}`);
  // eslint-disable-next-line no-console
  console.log('------------------------');

  return { success: true, message };
}

module.exports = { sendWhatsAppMessage };
