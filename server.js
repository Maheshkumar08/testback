require('dotenv').config();

const app = require('./app');
const { startReminderCron } = require('./cron/reminderJob');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`ReputeAI backend server running on port ${PORT}`);
  startReminderCron();
});
