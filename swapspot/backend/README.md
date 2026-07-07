# SwapSpot Backend

This is the local Node.js backend for the SwapSpot marketplace app.

## Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

3. Update `.env` with your local MySQL credentials.

4. Create the database and tables:
   ```bash
   mysql -u root -p < schema.sql
   ```
   Replace `root` with your MySQL username if needed.

5. Start the server:
   ```bash
   npm run dev
   ```

## API Endpoints

- `POST /api/auth/signup` - create account
- `POST /api/auth/login` - authenticate and receive a JWT
- `GET /api/profile` - get current user profile
- `PUT /api/profile` - update current user profile
- `GET /api/offers` - list offers
- `GET /api/offers/:id` - get offer details
- `POST /api/offers` - create a new offer
- `GET /api/favorites` - get user favorites
- `POST /api/favorites/:offerId` - toggle favorite
- `GET /api/messages` - list user messages
- `POST /api/messages` - send a message

## Notes

- The backend uses JWT authentication. Send `Authorization: Bearer <token>` on protected routes.
- The frontend should run on `http://localhost:5173` by default for CORS compatibility.
