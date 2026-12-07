# AgriLink - Complete Setup & Testing Guide

## Quick Start (5 minutes)

### Prerequisites

- ✅ Node.js 18+ installed
- ✅ MongoDB running (local or Atlas)
- ✅ npm dependencies installed

### Step 1: Configure MongoDB

Choose ONE of these options:

#### Option A: MongoDB Atlas (Cloud, Recommended)

1. Go to https://www.mongodb.com/atlas/database
2. Create a free account
3. Create a free shared cluster
4. Click "Connect" and select "Drivers"
5. Copy the connection string (format: `mongodb+srv://user:pass@cluster.mongodb.net/agrilink`)
6. Update `backend/.env`:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster0.mongodb.net/agrilink?retryWrites=true&w=majority
   ```

#### Option B: Local MongoDB

1. Download from https://www.mongodb.com/try/download/community
2. Install and start MongoDB (mongod should run as a service)
3. Verify with: `mongosh` or `mongo`
4. `backend/.env` already has: `MONGO_URI=mongodb://127.0.0.1:27017/agrilink`

### Step 2: Start Backend

```bash
cd backend
npm install              # (if not already done)
npm run seed             # Populates demo data
npm run dev              # Server runs on http://localhost:5000
```

**Expected output:**

```
AgriLink API running in development mode on port 5000
```

### Step 3: Start Frontend

Open a NEW terminal:

```bash
cd frontend
npm install              # (if not already done)
npm run dev              # Runs on http://localhost:5173
```

**Expected output:**

```
VITE ... ready in ... ms
➜  Local:   http://localhost:5173/
```

### Step 4: Open in Browser

Visit: **http://localhost:5173**

---

## Complete Testing Scenarios

### Test 1: Consumer Registration & Browse

**Steps:**

1. Click "Join AgriLink" button
2. Select "I'm a Consumer"
3. Fill in: name, email, password (min 6 chars), phone, city, state
4. Click "Create Account"
5. You should be redirected to `/products`

**Expected:**

- ✅ Account created
- ✅ JWT token stored in localStorage
- ✅ Navbar shows your name
- ✅ See list of products

**Demo accounts to try:**

- Email: `anita@agrilink.test`
- Password: configured locally via `SEED_DEMO_PASSWORD`

---

### Test 2: Farmer Registration & List Products

**Steps:**

1. Click "Join AgriLink"
2. Select "I'm a Farmer"
3. Fill in: name, farm name, email, password, phone, city, state
4. Click "Create Account"
5. Redirected to `/dashboard` (My Listings)
6. Click "Add Product"
7. Fill in:
   - Name: "Tomatoes"
   - Description: "Fresh ripe tomatoes from our farm"
   - Category: "vegetables"
   - Price: 50
   - Unit: "kg"
   - Quantity: 100
   - Harvest date: (today or past date)
   - Organic: (check if you want)
   - Click "Use current location" (optional)
8. Click "List Product"

**Expected:**

- ✅ Product appears in My Listings table
- ✅ Product appears in /products when browsing as consumer
- ✅ Can edit/delete products
- ✅ Can view "Incoming Orders" (empty initially)

**Demo farmer account:**

- Email: `ramesh@agrilink.test`
- Password: configured locally via `SEED_DEMO_PASSWORD`

---

### Test 3: Browse Products & Search

**Steps:**

1. Go to http://localhost:5173/products
2. Try:
   - Search: type "tomato" in search box, press Enter
   - Filter by category: select "vegetables" from dropdown
   - Try pagination: if multiple pages, click page numbers

**Expected:**

- ✅ Search filters products by name/description
- ✅ Category dropdown works
- ✅ Product cards show: name, farmer, price, stock, "Organic" badge

---

### Test 4: Product Details & Add to Cart

**Steps:**

1. Click any product card
2. On product detail page:
   - See full description
   - See farmer name and location
   - See farmer phone (if available)
   - Adjust quantity
   - Click "Add to Cart"

**Expected:**

- ✅ Toast notification: "Added X kg of [product] to cart"
- ✅ Cart icon in navbar shows count
- ✅ Quantity can be adjusted (1 to available amount)

---

### Test 5: Cart & Checkout

**Steps:**

1. Click cart icon in navbar (or go to /cart)
2. See items with:
   - Product name
   - Farmer name
   - Price per unit
   - Quantity input
   - Remove button
3. Modify quantity or remove items
4. Click "Proceed to Checkout"
5. Fill in delivery address:
   - Street
   - City
   - State
   - Pincode
   - Phone
6. Choose payment: "Cash on Delivery" (recommended for testing)
7. Click "Place Order"

**Expected:**

- ✅ Redirected to order detail page: `/orders/{orderID}`
- ✅ See order items
- ✅ See delivery address
- ✅ See total amount (items + delivery fee)
- ✅ Cart is cleared
- ✅ Toast: "Order placed successfully!"

---

### Test 6: View Orders (Consumer)

**Steps:**

1. Login as consumer
2. Click your name in navbar → should go to /orders
3. See list of all your orders
4. Click any order to see details

**Expected:**

- ✅ Order card shows: order ID, number of items, date, total, status
- ✅ Status badge shows current status (e.g., "placed")
- ✅ Order detail page shows status timeline

---

### Test 7: View & Update Orders (Farmer)

**Steps:**

1. Login as farmer
2. Click "Dashboard" in navbar
3. See "View Orders" button
4. Click "View Orders"
5. See incoming orders for your products
6. Click an order
7. See "Update Status" buttons
8. Click "Mark as confirmed" (or next stage)

**Expected:**

- ✅ Order list shows: order ID, customer name, date, total, status
- ✅ Only orders containing YOUR products show
- ✅ Can advance status through: placed → confirmed → harvested → shipped → delivered
- ✅ Can also cancel the order
- ✅ Status timeline updates on order detail page

---

### Test 8: Geolocation - Farmers Near Me

**Steps:**

1. Go to http://localhost:5173/nearby
2. Click "Use my current location"
3. Allow browser permission
4. See products/farmers within 25 km radius
5. Adjust radius slider (1-100 km)

**Expected:**

- ✅ Geolocation permission dialog appears
- ✅ After allowing, products load
- ✅ Changing radius re-fetches nearby products
- ✅ If no products in radius, shows message
- ✅ Products shown are from nearby farmers

**Debugging Tips:**

- Use Chrome DevTools > ... > More Tools > Sensors to mock location
- Or just click "Use my current location" and allow permission

---

### Test 9: Edit & Delete Product (Farmer)

**Steps:**

1. Login as farmer
2. Dashboard: My Listings
3. Click edit icon next to a product
4. Modify: name, price, quantity
5. Click "Save Changes"
6. Back in dashboard, verify changes
7. Click trash icon to delete
8. Confirm deletion

**Expected:**

- ✅ Edit form pre-fills current data
- ✅ Changes save successfully
- ✅ Delete removes product from list
- ✅ Deleted product no longer appears in consumer browse

---

### Test 10: Authentication & Protected Routes

**Steps:**

1. Logout (navbar → Logout)
2. Try to access /dashboard → redirected to /login
3. Try to access /cart → can access (public)
4. Try to access /checkout → redirected to /login
5. Try to access /orders → redirected to /login
6. Login with consumer account
7. Try to access /dashboard → redirected to /
8. Login with farmer account
9. Try to access /checkout → redirected to / (not consumer)
10. Try to access /cart → can access (public)

**Expected:**

- ✅ Non-existent routes 404 to /404
- ✅ Protected routes require login
- ✅ Role-specific routes (farmer dashboard) reject other roles
- ✅ JWT token is sent with every authenticated request

---

### Test 11: API Error Handling

**Steps:**

1. Try to login with wrong password → should see error
2. Try to register with existing email → should see error
3. Try to checkout with empty cart → should redirect to /cart
4. Try to add quantity more than available → input is capped
5. Try to place order with incomplete address → validation error
6. Try to edit another farmer's product (using DevTools) → 403 Forbidden

**Expected:**

- ✅ Error messages are user-friendly (not stack traces)
- ✅ Toast notifications show errors
- ✅ Form validation on frontend prevents bad data
- ✅ Backend validation catches edge cases
- ✅ Authorization checks prevent unauthorized actions

---

### Test 12: JWT Token Expiry & Logout

**Steps:**

1. Login successfully
2. Check localStorage: `agrilink_token` should exist
3. Logout
4. localStorage should be cleared
5. Try to access protected route → redirected to login

**Expected:**

- ✅ Token stored after login
- ✅ Token cleared after logout
- ✅ Protected pages redirect to login
- ✅ If token expires, frontend detects 401 and logs out

---

## Debugging Tips

### Backend Issues

#### "MongoDB connection error"

- Verify mongod is running or MongoDB Atlas URI is correct
- Check MONGO_URI in backend/.env
- Test connection: `mongosh "mongodb://127.0.0.1:27017"` (local)

#### "Port 5000 already in use"

- Find process: `lsof -i :5000` (Mac/Linux) or `netstat -ano | findstr :5000` (Windows)
- Kill it or change PORT in .env

#### API returns 401 Unauthorized

- Login again in frontend
- Check if JWT_SECRET in backend matches
- Verify Authorization header format: `Bearer <token>`

---

### Frontend Issues

#### Products not loading

1. Check browser DevTools > Network tab
2. Look for `/api/products` request
3. Check response status and body
4. If 500 error, check backend logs

#### Cart not persisting

- Open DevTools > Application > Storage > LocalStorage
- Check if `agrilink_cart` exists
- If empty, try adding product again

#### Geolocation not working

- Check browser permissions
- Must use HTTPS for real geolocation (or localhost works)
- Use DevTools Sensors to mock location for testing

#### "CORS error"

- Backend CORS is configured for localhost:5173
- If running on different port, update backend CLIENT_URL in .env
- Restart backend after changing .env

---

## Database Inspection

### Using MongoDB Atlas

1. Go to https://cloud.mongodb.com
2. Login and find your cluster
3. Click "Collections" to see data
4. Browse: `agrilink.users`, `agrilink.products`, `agrilink.orders`

### Using Local MongoDB (mongosh)

```bash
mongosh mongodb://127.0.0.1:27017/agrilink
```

Then:

```javascript
// See users
db.users.find().pretty();

// See products
db.products.find().pretty();

// See orders
db.orders.find().pretty();

// Count
db.products.countDocuments();
```

---

## Performance & Load Testing

After confirming all features work:

1. **Search Performance**
   - Backend uses text indexes on products
   - Try searching thousands of products

2. **Geospatial Query**
   - Backend uses 2dsphere indexes
   - Try large radius (100 km) with many farmers

3. **Concurrent Orders**
   - Try placing multiple orders simultaneously
   - Verify stock doesn't go negative (Mongoose transactions prevent this)

---

## Cleanup Before Deployment

```bash
# Remove development dependencies
npm prune --production

# Clear any sensitive data
rm backend/.env  # Replace with production .env

# Verify git ignores .env
git status       # Should NOT show .env

# Build frontend for production
cd frontend
npm run build    # Creates dist/ folder

# Test production build locally
npm install -g serve
serve dist       # Runs on port 3000 for testing
```

---

## Common Interview Talking Points

### Architecture

- "Frontend talks to backend via REST API using Axios"
- "Backend uses Express with middleware for auth, validation, security"
- "MongoDB stores all data; Mongoose handles schema validation"

### Authentication

- "JW tokens stored in localStorage on frontend"
- "Every request includes `Authorization: Bearer <token>` header"
- "Backend verifies token with JWT_SECRET"
- "Password hashing done with bcryptjs"

### Geolocation

- "MongoDB 2dsphere index enables efficient `$near` queries"
- "Browser Geolocation API gets user coordinates"
- "Nearby endpoint takes lng/lat/distance and returns sorted results"

### Order Transactions

- "Mongoose sessions ensure order + stock decrement are atomic"
- "If stock check fails, entire transaction rolls back"
- "Prevents overselling under concurrent checkouts"

### Role-Based Access

- "Three roles: consumer, farmer, admin"
- "`authorize()` middleware checks req.user.role"
- "Consumers can't list products; Farmers can't checkout"

---

## Next Steps for Production

1. Set up MongoDB Atlas production cluster with backups
2. Generate strong JWT_SECRET (not the default)
3. Enable HTTPS / SSL certificates
4. Set up CI/CD pipeline (GitHub Actions, Vercel, Render)
5. Deploy backend to Render/Railway/Heroku
6. Deploy frontend to Vercel/Netlify
7. Set up error logging (Sentry)
8. Monitor application performance (New Relic, Datadog)
9. Implement image hosting (Cloudinary, S3)
10. Add payment gateway (Razorpay, Stripe)
