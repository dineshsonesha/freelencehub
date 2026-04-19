const cron = require('node-cron');
const Task = require('../models/Task');


cron.schedule('*/5 * * * *', async () => {
  try {
    const currentDate = new Date();


    const overdueTasks = await Task.find({
      status: { $in: ['IN_PROGRESS', 'PAYMENT_HELD'] },
      deadline: { $lte: currentDate }
    });

    if (overdueTasks.length === 0) return;

    for (const task of overdueTasks) {
      task.status = 'auto_submitted';
      task.completedAt = currentDate;
      await task.save();

    }
  } catch (error) {
    console.error('[CRON Error] autoSubmitTask:', error.message);
  }
});