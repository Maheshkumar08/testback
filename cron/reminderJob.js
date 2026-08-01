const cron = require('node-cron');
const supabase = require('../config/supabase');
const { sendWhatsAppMessage } = require('../utils/whatsapp');

/**
 * Runs every 5 minutes.
 * Finds all pending customers whose scheduled_time has passed,
 * sends (prints) a WhatsApp message for each, and marks them as sent.
 * A failure on one customer does not stop processing of the others.
 */
async function processDueReminders() {
  const nowIso = new Date().toISOString();

  const { data: dueCustomers, error } = await supabase
    .from('customers')
    .select('*')
    .eq('status', 'pending')
    .lte('scheduled_time', nowIso);

  if (error) {
    // eslint-disable-next-line no-console
    console.error('[reminderJob] Failed to fetch due customers:', error.message);
    return;
  }

  if (!dueCustomers || dueCustomers.length === 0) {
    // eslint-disable-next-line no-console
    console.log('[reminderJob] No pending reminders due at this time.');
    return;
  }

  // eslint-disable-next-line no-console
  console.log(`[reminderJob] Processing ${dueCustomers.length} due reminder(s)...`);

  for (const customer of dueCustomers) {
    try {
      sendWhatsAppMessage(customer);

      const { error: updateError } = await supabase
        .from('customers')
        .update({
          status: 'sent',
          sent_at: new Date().toISOString(),
        })
        .eq('id', customer.id);

      if (updateError) {
        // eslint-disable-next-line no-console
        console.error(`[reminderJob] Failed to update customer ${customer.id}:`, updateError.message);
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`[reminderJob] Error processing customer ${customer.id}:`, err.message);
      // Continue with the next customer regardless of this failure.
    }
  }

  // eslint-disable-next-line no-console
  console.log('[reminderJob] Finished processing due reminders.');
}

function startReminderCron() {
  // Every 5 minutes
  cron.schedule('*/5 * * * *', () => {
    processDueReminders().catch((err) => {
      // eslint-disable-next-line no-console
      console.error('[reminderJob] Unexpected error in cron tick:', err.message);
    });
  });

  // eslint-disable-next-line no-console
  console.log('[reminderJob] Reminder cron scheduled to run every 5 minutes.');
}

module.exports = { startReminderCron, processDueReminders };
