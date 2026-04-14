# Smart E-Commerce Platform

Production-ready multi-page e-commerce project with a static frontend and a full REST backend API.

## Project Structure

```text
/frontend
  /pages (index, product, cart, checkout, login, admin)
  /css/style.css
  /js/main.js
/backend
  /config
  /controllers
  /middleware
  /models
  /routes
  /utils
  .env
  .env.example
  server.js
  package.json
```

## Backend Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```
2. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Update secrets and credentials in `.env`.
3. **Run API**
   ```bash
   npm run dev
   ```
4. **Production start**
   ```bash
   npm start
   ```

## Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
FRONTEND_URL=http://localhost:3000
```

## API Base URL

`/api/v1`

## API Endpoints

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh-token`
- `POST /auth/forgot-password`
- `POST /auth/reset-password/:token`

### Products
- `GET /products`
- `GET /products/categories`
- `GET /products/:id`
- `POST /products` (Admin)
- `PUT /products/:id` (Admin)
- `DELETE /products/:id` (Admin soft delete)

### Cart (Auth)
- `GET /cart`
- `POST /cart/add`
- `PUT /cart/update`
- `DELETE /cart/remove/:productId`
- `DELETE /cart/clear`

### Orders
- `POST /orders` (Auth)
- `GET /orders` (Auth)
- `GET /orders/:id` (Auth)
- `PUT /orders/:id/cancel` (Auth)
- `GET /orders/admin/all` (Admin)
- `PUT /orders/:id/status` (Admin)

### Payment
- `POST /payment/create-order` (Auth)
- `POST /payment/verify` (Auth)
- `POST /payment/webhook`

### Users
- `GET /users/profile` (Auth)
- `PUT /users/profile` (Auth)
- `PUT /users/change-password` (Auth)
- `GET /users` (Admin)
- `PUT /users/:id/role` (Admin)
- `DELETE /users/:id` (Admin soft delete)

### Admin
- `GET /admin/dashboard` (Admin)
- `GET /admin/revenue?from=&to=` (Admin)

## Security & Middleware

- `helmet` for security headers
- `cors` using `FRONTEND_URL`
- `express-rate-limit`: global + stricter auth limiter
- JWT authentication and admin authorization middleware
- Express-validator for request validation
- Global error handling with production-safe stack behavior

## Notes

- Passwords are hashed with bcrypt (12 rounds).
- Refresh tokens are stored per user for logout/revocation support.
- Razorpay signatures are verified using HMAC SHA-256.
- API responses are standardized via utility formatter.
