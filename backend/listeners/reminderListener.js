const appointmentEvents = require('../events/appointmentEvents');

function sendReminder(details) {
  const timestamp = () => new Date().toISOString();
  console.log(`[REMINDER] start ${timestamp()} ${details.appointmentNo}`);
  return new Promise((resolve) => setTimeout(resolve, 2000)).then(() => {
    console.log(`[REMINDER] done ${timestamp()} ${details.appointmentNo}`);
  });
}

appointmentEvents.on('appointment-booked', (details) => {
  Promise.resolve().then(() => sendReminder(details)).catch((error) => {
    console.error('[REMINDER] failed:', error.message);
  });
});
