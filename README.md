# twitter-backend

A Twitter-like backend API built with Node.js, Express 5, and MongoDB (Mongoose).

## Tech
- Node.js, Express 5
- MongoDB with Mongoose — models for users, tweets, comments, likes, and hashtags
- JWT authentication with Passport (`passport-jwt`), password hashing with bcrypt
- File uploads with Multer and Multer-S3 (AWS S3) — optional, only used when `BUCKET_NAME` is set
- Layered structure: routes, controllers, services, repositories, models

## API endpoints
Base path: `/api/v1` (mounted at `/api` in `src/index.js`).
All responses use one shape: success `{ success: true, message, data }`, error `{ success: false, message, error }`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/v1/health` | No | Health check → `{"status":"ok"}` |
| POST | `/api/v1/signup` | No | Create a user account |
| POST | `/api/v1/login` | No | Log in and get a JWT |
| GET | `/api/v1/users/:id` | No | Public user profile (no password hash) |
| POST | `/api/v1/tweets` | Yes | Create a tweet (max 280 chars, optional image if S3 is configured) |
| GET | `/api/v1/tweets` | No | List tweets, newest first — `?page&limit` (defaults 1/20, limit clamped 1–100), response includes `total`, `page`, `limit` |
| GET | `/api/v1/tweets/:id` | No | One tweet with its comments and `likeCount` |
| DELETE | `/api/v1/tweets/:id` | Yes | Delete your own tweet (also removes its comments, likes and hashtag links) |
| POST | `/api/v1/comments` | Yes | Create a comment on a tweet or comment |
| POST | `/api/v1/likes/toggle` | Yes | Toggle a like on a tweet |

## How to run
```bash
npm install
cp .env.example .env   # set MongoDB URI, JWT secret, and AWS/S3 settings used in src/config
npm start              # node src/index.js, port 3000
```

No local MongoDB? Run against an in-memory database instead (dev only, needs the `mongodb-memory-server` devDependency — it downloads a MongoDB binary on first run):
```bash
npm run dev:memory     # starts in-memory MongoDB + the server on port 3000
```

For live reload during development:
```bash
npm run dev            # nodemon src/index.js
```

## Structure
```
src/
  config/      # database (MongoDB), JWT middleware, S3 file-upload config
  controllers/ # auth, user, tweet, comment, like
  middleware/  # JWT authentication
  models/      # user, tweet, comment, like, hashtags
  repository/  # CRUD and per-model repositories
  routes/      # /api/v1 routes
  services/    # user, tweet, comment, like
  utils/       # shared error shape / AppError / ObjectId check
  index.js     # Express app, port 3000
scripts/
  run-dev-memory.js  # dev-only runner: in-memory MongoDB + server
```

## License
MIT
