const cron = require("node-cron");
const WorkDay = require("../models/WorkDay");

const autoCloseStaleWorkDays = () => { 
// Runs every day at 12:01 AM
cron.schedule("1 0 * * *", async () => {
  console.log("Auto-closing stale workdays...");

  try {
    const now = new Date();

    const expiredWorkdays = await WorkDay.find({
      isActive: true,
      startTime: { $lt: new Date(now.toDateString()) }, // Started before today
    });

    for (const day of expiredWorkdays) {
      day.endTime = new Date(`${now.toDateString()}T00:00:00`);
      day.isActive = false;
      day.notes = `${day.notes || ""} | Auto-closed at midnight`;
      await day.save();
      console.log(`Auto-closed workday for user ${day.userId}`);
    }
  } catch (err) {
    console.error("Error auto-closing workdays:", err);
  }
});
}

module.exports = autoCloseStaleWorkDays
