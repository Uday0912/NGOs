# Backend Server

Node.js + Express.js backend for the Smart Donation Platform.

## Setup

1. Install dependencies: `npm install`
2. Create `.env` file (see `.env.example`)
3. Start MongoDB
4. Run server: `npm run dev`

## API Documentation

See main README.md for API endpoints.

## Project Structure

```
server/
├── config/          # Database configuration
├── controllers/     # Route controllers
├── middleware/      # Auth, upload middleware
├── models/          # Mongoose models
├── routes/          # API routes
├── uploads/         # File uploads
└── utils/           # Utility functions
```

