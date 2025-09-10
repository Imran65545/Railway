# AnimeXcite Agenda Worker

This is a standalone Agenda worker for publishing scheduled posts.

## Environment Variables Required

- `MONGODB_URI` - Your MongoDB connection string
- `NODE_ENV` - Set to "production"

## Local Development

```bash
npm install
npm run dev
```

## Production Deployment

```bash
npm install
npm start
```

## Railway Deployment

1. Connect your GitHub repo to Railway
2. Set environment variables in Railway dashboard
3. Deploy the `railway-worker` folder as a separate service
