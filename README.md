# JavaShipped Coffee Order Manager — Extended MERN Project

This is the extension of the earlier JavaShipped Coffee Order Manager. The existing warm pastel React UI, landing page, drinks menu, order form, tracking page, kitchen board and analytics view are retained and connected to the extended backend.

## New features added for the assignment

- MongoDB connection through Mongoose and `.env` configuration.
- Mongoose models for drinks, customers, orders and kitchen staff.
- REST APIs for menu, order placement, customer order lookup, status updates, cancellation and analytics.
- Stock validation and automatic stock restoration after eligible cancellation.
- Staff registration and login with bcrypt password hashing and JWT authentication.
- JWT-protected kitchen order list, kitchen status updates and analytics.
- React login/register screen and protected Kitchen/Analytics routes.
- Order tracking by customer's 10-digit mobile number; the list refreshes every five seconds.
- CORS origin allow-list configuration for local and deployed frontend URLs.

## Project structure

```text
coffee-order-manager/
  client/
    src/
      App.jsx
      api.js
      styles.css
      data/drinks.js
  server/
    index.js
    models.js
    seed.js
    CRUD_EXAMPLES.js
    .env.example
  docker-compose.yml
  README.md
```

## Requirements

Install Node.js 18 or later. Use MongoDB locally/Docker or MongoDB Atlas.

## Run locally (no cloud account needed)

### 1. Start MongoDB

From the project root:

```bash
docker compose up -d mongodb
```

If Docker is not installed, install MongoDB Community Server and make sure it is running on `mongodb://127.0.0.1:27017`.

### 2. Configure and start the backend

Open a terminal in `server`:

```bash
npm install
```

Copy `.env.example` to `.env` and set a private JWT secret. Example:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/coffeeDB
JWT_SECRET=replace_with_a_long_random_secret_string
CLIENT_URL=http://localhost:5173
```

Then run:

```bash
npm run seed
npm run dev
```

The seed script inserts/upserts six drinks into `coffeeDB.drinks`. The API runs at `http://localhost:5000`.

### 3. Start the React frontend

Open a second terminal in `client`:

```bash
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Then run:

```bash
npm run dev
```

Open the local Vite URL shown in the terminal (normally `http://localhost:5173`).

## Staff login

1. Open `http://localhost:5173/login`.
2. Select **Create a staff account** and register a name, email and password (minimum 6 characters).
3. Log in using the same email and password.
4. The app saves the JWT in browser local storage and opens the Kitchen board.
5. Use the Kitchen board to advance orders in sequence: `Received → Being Prepared → Delivered`.
6. Log out to remove the token.

For a real public deployment, staff registration should be restricted to an administrator/invitation flow. This educational assignment exposes registration so the examiner can create a staff account.

## API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| GET | `/api/drinks` | Public | Fetch menu from MongoDB |
| POST | `/api/orders` | Public | Validate order, calculate total on server, deduct stock |
| GET | `/api/orders/customer/:mobile` | Public | Retrieve orders for a 10-digit mobile number |
| GET | `/api/orders` | Public | List orders for the customer-facing demo |
| DELETE | `/api/orders/:id` | Public | Cancel only `Received` order and restore stock |
| POST | `/api/auth/register` | Public | Register kitchen staff; password is bcrypt-hashed |
| POST | `/api/auth/login` | Public | Verify credentials and return JWT |
| GET | `/api/auth/me` | JWT | Return logged-in staff details |
| GET | `/api/admin/orders` | JWT | List kitchen orders |
| PATCH | `/api/orders/:id/status` | JWT | Advance exactly one status step |
| GET | `/api/analytics` | JWT | MongoDB aggregation for order/sales/drink totals |

For protected endpoints send this header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example order request

```json
{
  "customerName": "Kumar Ramtirtha",
  "mobile": "9876543210",
  "drinkId": "MONGODB_DRINK_OBJECT_ID",
  "size": "Medium",
  "quantity": 2,
  "address": "Bhubaneswar, Odisha"
}
```

The backend computes `total = drink price × quantity`. The frontend's displayed total is informational only.

## CRUD examples

The file `server/CRUD_EXAMPLES.js` contains mongosh examples for create, read, update and delete operations. Connect to the database:

```bash
docker exec -it javashipped-mongo mongosh coffeeDB
```

## Deployment checklist

### MongoDB Atlas
1. Create an Atlas cluster and database user.
2. Add the Render backend's outbound access as permitted by your Atlas Network Access configuration. For a temporary class demo, `0.0.0.0/0` can be used only if your instructor permits it; use stronger network restrictions for production.
3. Copy the Atlas connection string and replace the username/password placeholders.
4. Use database name `coffeeDB` in the connection string.

### Render backend
1. Create a new Web Service from the GitHub repository.
2. Set the **Root Directory** to `server`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables:
   - `MONGODB_URI` = Atlas connection string ending in `/coffeeDB`
   - `JWT_SECRET` = long random secret
   - `CLIENT_URL` = deployed frontend URL (exact origin, no trailing slash)
   - `NODE_ENV` = `production`
6. After deployment, run the seed command once using the Render Shell: `npm run seed`.

### Vercel / Netlify frontend
1. Import the same GitHub repository.
2. Set the **Root Directory** to `client`.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add `VITE_API_URL` = `https://YOUR-RENDER-SERVICE.onrender.com/api`.
6. SPA rewrite configuration is included as `client/vercel.json` and `client/netlify.toml`, so `/login`, `/kitchen`, `/orders` and `/analytics` serve `index.html`.
7. Update the Render `CLIENT_URL` value to the exact deployed frontend origin.

## Verification checklist

- [ ] Menu loads from MongoDB and at least six drinks are present.
- [ ] A valid order is saved with status `Received`.
- [ ] A mobile number other than 10 digits is rejected.
- [ ] Quantity less than 1 and invalid size are rejected.
- [ ] Insufficient stock returns `Out of stock`.
- [ ] Order total is calculated on the server.
- [ ] Customer order lookup works by mobile number.
- [ ] Staff password is stored as a bcrypt hash.
- [ ] Login returns a JWT; invalid credentials return `Invalid credentials`.
- [ ] Kitchen API rejects requests without a valid JWT.
- [ ] Status can move only one step at a time.
- [ ] Cancellation is allowed only for `Received` orders and restores stock.
- [ ] Analytics returns total orders, total sales and per-drink counts.
- [ ] Deployed frontend and backend URLs work.

## Important notes

- The ZIP contains the code and local setup instructions. Cloud deployment cannot be completed without access to your own GitHub, MongoDB Atlas, Render and Vercel/Netlify accounts; do not share passwords or secret keys in chat.
- This is a student project. For production, use database transactions for stock decrement/order creation and cancellation/stock restoration, restrict staff registration, and use stronger role management.
