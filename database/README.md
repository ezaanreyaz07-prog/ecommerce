# Database Layer (MongoDB + Redis)

Complete data layer for Smart E-Commerce Platform.

## Setup

1. Install MongoDB locally (or use Atlas URI)
2. Install Redis locally (or use Redis Cloud)
3. Copy `backend/.env.example` to `backend/.env` and fill values
4. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
5. Run migrations:
   ```bash
   npm run migrate
   ```
6. Run seed data:
   ```bash
   npm run seed
   ```

## Collections Overview

| Collection | Purpose | Key Fields |
|---|---|---|
| users | User identity/auth/profile | email, role, isActive, refreshToken |
| categories | Product taxonomy | name, slug, parent |
| products | Catalog and inventory | slug, category, price, stock, ratings |
| carts | Per-user shopping cart | userId, items[], discountAmount |
| orders | Checkout + lifecycle state | orderNumber, userId, items, statuses |
| orderitems | Optional order item materialization | orderId, productId, subtotal |
| payments | Payment transaction details | orderId, razorpayOrderId, status |
| reviews | Product reviews | productId, userId, rating, isVerified |

## Index Strategy

- **User indexes**: email unique for login identity; role/isActive for admin/user listing filters.
- **Category indexes**: slug unique for SEO routes; parent for category trees.
- **Product indexes**: category/price/sold/rating/isFeatured for listing and sorting; text index for search relevance.
- **Cart index**: one-cart-per-user via unique `userId`.
- **Order indexes**: orderNumber unique lookup, user/date/status for account history/admin dashboards.
- **Payment indexes**: order + razorpay IDs for verification/webhooks.
- **Review indexes**: one review per user-product and fast product review listing by recency.

## Redis Keys Reference

| Key Pattern | Type | TTL | Purpose |
|---|---|---:|---|
| `blacklist:TOKEN_HASH` | String | 30 days | Refresh token invalidation |
| `ratelimit:IP_ADDRESS` | String | 900 sec | Rate limit tracking |
| `cart:USER_ID` | String(JSON) | 3600 sec | Cart cache |
| `product:PRODUCT_ID` | String(JSON) | 1800 sec | Product detail cache |
| `admin:dashboard:stats` | String(JSON) | 300 sec | Dashboard cache |
| `reset:USER_EMAIL` | String | 3600 sec | Password reset token |

## Sample Queries

### 1) Revenue by day (last 7 days)
```js
Order.aggregate([
  { $match: { paymentStatus: 'paid', createdAt: { $gte: sevenDaysAgo } } },
  { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' } } },
  { $sort: { _id: 1 } }
]);
```

### 2) Product text search with category filter
```js
Product.find({
  isActive: true,
  category: categoryId,
  $text: { $search: 'wireless earbuds' }
}).sort({ score: { $meta: 'textScore' } });
```

### 3) User order history (paginated)
```js
Order.find({ userId })
  .sort({ createdAt: -1 })
  .skip((page - 1) * limit)
  .limit(limit);
```

### 4) Product rating update from reviews
```js
Review.aggregate([
  { $match: { productId } },
  { $group: { _id: '$productId', avgRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }
]);
```
