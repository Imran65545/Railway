import Agenda from 'agenda';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const mongoUrl = process.env.MONGODB_URI;
if (!mongoUrl) {
  console.error('MONGODB_URI is not set. Exiting.');
  process.exit(1);
}

console.log('Connecting to MongoDB...');
await mongoose.connect(mongoUrl);
console.log('MongoDB connected successfully');

const agenda = new Agenda({ db: { address: mongoUrl, collection: 'agendaJobs' } });

agenda.define('publish news', async (job) => {
  const { postId } = job.attrs.data || {};
  if (!postId) return;
  const _id = new mongoose.Types.ObjectId(postId);
  await mongoose.connection.collection('news').updateOne(
    { _id },
    { $set: { status: 'published', publishedAt: new Date() } }
  );
  console.log(`[Agenda] Published news ${postId}`);
});

agenda.define('publish blog', async (job) => {
  const { postId } = job.attrs.data || {};
  if (!postId) return;
  const _id = new mongoose.Types.ObjectId(postId);
  await mongoose.connection.collection('blogs').updateOne(
    { _id },
    { $set: { status: 'published', publishedAt: new Date() } }
  );
  console.log(`[Agenda] Published blog ${postId}`);
});

// Fallback scanner to publish any overdue scheduled posts
agenda.define('publish due news', async () => {
  const now = new Date();
  const res = await mongoose.connection.collection('news').updateMany(
    { status: 'scheduled', scheduledAt: { $lte: now } },
    { $set: { status: 'published', publishedAt: now } }
  );
  if (res.modifiedCount) {
    console.log(`[Agenda] Published ${res.modifiedCount} overdue news posts`);
  }
});

agenda.define('publish due blogs', async () => {
  const now = new Date();
  const res = await mongoose.connection.collection('blogs').updateMany(
    { status: 'scheduled', scheduledAt: { $lte: now } },
    { $set: { status: 'published', publishedAt: now } }
  );
  if (res.modifiedCount) {
    console.log(`[Agenda] Published ${res.modifiedCount} overdue blog posts`);
  }
});

agenda.define('publish theory', async (job) => {
  const { postId } = job.attrs.data || {};
  if (!postId) return;
  const _id = new mongoose.Types.ObjectId(postId);
  await mongoose.connection.collection('theories').updateOne(
    { _id },
    { $set: { status: 'published', publishedAt: new Date() } }
  );
  console.log(`[Agenda] Published theory ${postId}`);
});

agenda.define('publish due theories', async () => {
  const now = new Date();
  const res = await mongoose.connection.collection('theories').updateMany(
    { status: 'scheduled', scheduledAt: { $lte: now } },
    { $set: { status: 'published', publishedAt: now } }
  );
  if (res.modifiedCount) {
    console.log(`[Agenda] Published ${res.modifiedCount} overdue theory posts`);
  }
});

agenda.on('ready', () => console.log('[Agenda] ready'));
agenda.on('start', (job) => console.log(`[Agenda] start ${job.attrs.name} ${job.attrs._id}`));
agenda.on('success', (job) => console.log(`[Agenda] success ${job.attrs.name} ${job.attrs._id}`));
agenda.on('fail', (err, job) => console.error(`[Agenda] fail ${job?.attrs?.name}`, err?.message || err));

await agenda.start();

// Ensure the scanner runs every minute
await agenda.every('1 minute', 'publish due news');
await agenda.every('1 minute', 'publish due blogs');
await agenda.every('1 minute', 'publish due theories');

console.log('[Agenda] Worker started.');

// Keep process alive
process.on('SIGINT', async () => {
  console.log('Shutting down Agenda...');
  await agenda.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down Agenda...');
  await agenda.stop();
  process.exit(0);
});
