# Motobond Inventory API

## Setup

1. Install Node.js and start a local MongoDB server, or create a MongoDB Atlas database.
2. From the `backend` folder, install dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB connection URL.
4. Set `JWT_SECRET` in `.env` to a random secret of at least 32 characters. Generate one with:

   ```sh
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. Start the API:

   ```sh
   npm run dev
   ```

The API starts at `http://localhost:5000`. Check `GET /api/health` to see the connection status.

## API routes

- `GET /api/products`, `POST /api/products`
- `GET /api/products/:id`, `PUT /api/products/:id`, `DELETE /api/products/:id`
- `PUT /api/products/:id/stock` with `{ "quantity": 10 }` to set stock, or `{ "quantity": 10, "operation": "add" }` to receive stock
- `GET /api/vendors`, `POST /api/vendors`
- `GET /api/vendors/:id`, `PUT /api/vendors/:id`, `DELETE /api/vendors/:id`
- `GET /api/inventory` lists rolls with remaining stock; `POST /api/inventory` adds one roll
- `PATCH /api/inventory/:id/cut` cuts a roll with `{ "quantity": 5 }`
- `GET /api/orders`, `POST /api/orders` with a client-generated `idempotencyKey`, `GET /api/orders/:id`, and `PUT /api/orders/:id/status` with `{ "status": "Processing" }`
- `GET /api/stock-history`, `POST /api/stock-history`
- `POST /api/employees/register` with `{ "name": "Employee Name", "employeeId": "EMP-001", "email": "employee@example.com", "password": "choose-a-password" }`
- `POST /api/employees/login` with `{ "employeeId": "EMP-001", "email": "employee@example.com", "password": "your-password" }`
- `GET /api/employees/profile` with `Authorization: Bearer <token>`

Employee registration assigns the `employee` role; roles cannot be selected in the public registration request. Passwords are hashed with bcrypt. Employee login returns a JWT that expires after 8 hours. Product management, vendor, inventory, stock-history and employee order-management APIs require that token. Product catalogue reads and customer order placement/tracking remain public.

Product stock is stored in the `stock` field alongside car compatibility, homepage featured status and best-seller status on the shared MongoDB product records. Employees can select featured products and best sellers in the product form. Customer orders include customer contact and address details, price snapshots and line quantities. Orders atomically check and decrement available stock before being saved, and placement/cancellation are recorded in stock history. Cancelling an order restores its stock only once. Customers can track an order using its MongoDB ID.

For the React app, set `VITE_API_URL=http://localhost:5000/api` in `frontend/.env` and restart Vite. Run the frontend separately from the `frontend` folder with `npm run dev`; the employee login is at `/employee/login`, and the protected dashboard is at `/employee/dashboard`.
