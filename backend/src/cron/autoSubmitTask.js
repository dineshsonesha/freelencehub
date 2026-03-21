const cron = require('node-cron');
const Task = require('../models/Task');

// Run every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  try {
    const currentDate = new Date();

    // Find all active projects where deadline has passed
    const overdueTasks = await Task.find({
      status: { $in: ['IN_PROGRESS', 'PAYMENT_HELD'] },
      deadline: { $lte: currentDate }
    });

    if (overdueTasks.length === 0) return;

    for (const task of overdueTasks) {
      task.status = 'auto_submitted';
      task.completedAt = currentDate;
      await task.save();

      console.log(`[CRON] Task ${task._id} specifically auto-submitted due to passed deadline.`);
    }
  } catch (error) {
    console.error('[CRON Error] autoSubmitTask:', error.message);
  }
});
