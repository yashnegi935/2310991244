const { Queue, Worker } = require('bullmq');
const Notification = require('../models/Notification');

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
};

// Queue for handling bulk notification tasks
const notificationQueue = new Queue('bulk-notifications', { connection });

// Worker processes the jobs from the queue asynchronously
const worker = new Worker('bulk-notifications', async job => {
  const { notifications } = job.data;
  console.log(`[Worker] Processing bulk notification job for ${notifications.length} users`);
  
  try {
    // Stage 5: Using insertMany for Bulk operation to the database
    await Notification.insertMany(notifications);
    console.log('[Worker] Bulk DB insert successful');
    
    // In a full production system, we would also:
    // 1. Dispatch email tasks to a separate email queue
    // 2. Publish to Redis Pub/Sub so all Socket.io nodes can broadcast to clients
  } catch (error) {
    console.error('[Worker] Bulk insert failed', error);
    throw error; // Throwing error triggers BullMQ retry mechanism
  }
}, { 
  connection, 
  concurrency: 5 // Process up to 5 batch jobs concurrently
});

worker.on('completed', job => {
  console.log(`[Worker] Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.log(`[Worker] Job ${job.id} failed with error ${err.message}`);
});

module.exports = { notificationQueue };
