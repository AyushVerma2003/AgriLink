# AgriLink

**A farmer-to-consumer marketplace for discovering and ordering agricultural produce directly from local farms.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

AgriLink brings farmers and consumers together through searchable product listings, location-based discovery, and online order management.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Database Design](#database-design)
- [Product Image Uploads](#product-image-uploads)
- [Location-Based Discovery](#location-based-discovery)
- [Screenshots and Demo](#screenshots-and-demo)
- [Security](#security)
- [Known Limitations and Future Work](#known-limitations-and-future-work)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

## Project Overview

AgriLink is a MERN-stack marketplace intended to connect agricultural producers directly with consumers. It provides farmers with a digital storefront for listing produce and handling incoming orders, while consumers can browse products, search by name or category, and discover produce near their current location.

The project addresses the friction of finding local agricultural products online and aims to reduce reliance on intermediaries by making listings, prices, availability, and seller information accessible in one place. Farmers control their product listings; consumers can place orders and follow their fulfillment status.

## Features

### Farmer

- Register and sign in with a farmer account.
- View a dashboard of the farmer's own product listings.
- Create, edit, and delete product listings, including price, quantity, category, harvest date, and organic status.
- Upload up to five product images per request.
- View incoming orders that contain products from the farmer.
- Advance an order's fulfillment status through placed, confirmed, harvested, shipped, and delivered, or cancel it.
- Attach coordinates to a listing using browser geolocation, or use the farmer profile's location.

### Consumer

- Register and sign in with a consumer account.
- Browse active product listings, search by text, filter by category, and navigate paginated results.
- View product details, availability, seller information, and product images.
- Add products to a cart, change quantities, and remove items. Cart contents persist in browser `localStorage`.
- Check out with a delivery address and place orders containing products from multiple farmers.
- View order history, order details, and fulfillment status.
- Use browser geolocation to find products within a selected radius.

### Scope notes

- The nearby-products page displays products; the backend also exposes a nearby-farmer profile endpoint.
- A payment method can be selected and stored with an order, but there is no payment gateway or online payment processing.
- The project contains an `admin` role in backend authorization checks, but does not include an admin registration flow or admin UI.
- Images are uploaded to Cloudinary when upload credentials are configured. Listings may also be created without uploading image files.

## Technology Stack

| Area | Technologies used |
| --- | --- |
| Frontend | React `^18.3.1`, React DOM `^18.3.1`, Vite `^5.3.1`, React Router DOM `^6.24.0` |
| UI and styling | Tailwind CSS `^3.4.4`, PostCSS, React Icons `^5.2.1`, React Hot Toast `^2.4.1` |
| API client | Axios `^1.7.2` |
| Backend | Node.js `>=18`, Express `^4.19.2` |
| Database | MongoDB with Mongoose `^8.4.0` |
| Authentication | JSON Web Tokens (`jsonwebtoken`), password hashing with `bcryptjs` |
| Validation and middleware | `express-validator`, Multer, Helmet, `express-mongo-sanitize`, `express-rate-limit`, CORS |
| Image storage | Cloudinary `^2.11.0` (used for uploaded product images) |
| Location | Browser Geolocation API, GeoJSON `Point`, MongoDB `2dsphere` indexes and `$near` queries; no map-rendering library is included |
| Development tools | ESLint `^8.57.0`, Nodemon `^3.1.0`, Vite |

## Architecture

The React application calls the Express REST API. The API uses Mongoose to read and write MongoDB documents. Authenticated requests carry a JWT in the `Authorization` header. Product image uploads are sent to Cloudinary by the backend, and browser coordinates are sent to the API for nearby searches.

```mermaid
flowchart LR
    Actors["Consumer / Farmer"] --> Browser["React frontend<br/>Vite · React Router · Context"]
    Browser -->|"REST / JSON; JWT Bearer token"| API["Express API"]
    API -->|"Mongoose models"| DB[("MongoDB")]
    Browser -->|"Image files via FormData"| API
    API -->|"Multer memory upload"| Cloudinary["Cloudinary"]
    Cloudinary -->|"Secure image URL"| API
    API -->|"Store image URL"| DB
    Geo["Browser Geolocation API"] -->|"Coordinates for nearby search"| Browser
    API <-->|"GeoJSON / 2dsphere queries"| DB
```

## Project Structure

The following is the project tree currently present in the repository:

```text
agrilink/
├── .gitignore
├── PROJECT_STATUS.md
├── README.md
├── TESTING_GUIDE.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   ├── config/
│   │   ├── cloudinary.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── orderController.js
│   │   ├── productController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── upload.js
│   │   └── validators.js
│   ├── models/
│   │   ├── Order.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── productRoutes.js
│   │   └── userRoutes.js
│   └── utils/
│       ├── cloudinaryUpload.js
│       ├── generateToken.js
│       └── seeder.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   ├── authApi.js
        │   ├── axios.js
        │   ├── orderApi.js
        │   └── productApi.js
        ├── components/
        │   ├── Footer.jsx
        │   ├── Navbar.jsx
        │   ├── PrivateRoute.jsx
        │   ├── ProductCard.jsx
        │   └── StatusBadge.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   └── CartContext.jsx
        └── pages/
            ├── AddEditProduct.jsx
            ├── Cart.jsx
            ├── Checkout.jsx
            ├── FarmerDashboard.jsx
            ├── FarmerOrders.jsx
            ├── Home.jsx
            ├── Login.jsx
            ├── MyOrders.jsx
            ├── Nearby.jsx
            ├── NotFound.jsx
            ├── OrderDetail.jsx
            ├── ProductDetail.jsx
            ├── Products.jsx
            └── Register.jsx
```

- `frontend/src/pages/` contains the routed screens; route definitions are in `App.jsx`.
- `frontend/src/components/` contains shared UI and the client-side protected-route guard.
- `frontend/src/context/` provides authentication and cart state. Cart items are persisted in local storage.
- `frontend/src/api/` contains the Axios instance and resource-specific API functions.
- `backend/routes/` maps HTTP routes to controllers; `controllers/` contains request handling.
- `backend/models/` defines Mongoose schemas and indexes; `middleware/` contains authentication, validation, upload, and error handling.
- `backend/config/` configures MongoDB and Cloudinary; `backend/utils/` contains token, upload, and seed helpers.

## Getting Started

### Prerequisites

- Node.js 18 or later and npm.
- MongoDB. Order placement uses a MongoDB transaction, so the MongoDB deployment must support transactions (for example, MongoDB Atlas or a local replica set; a standalone local server is not sufficient for that flow).
- Cloudinary credentials only if you want to upload product images.

### Clone the repository

Use the repository's actual Git URL in place of the placeholder:

```powershell
git clone <repository-url>
Set-Location <cloned-project-directory>
```

Run the following from the directory containing the `backend` and `frontend` folders.

### Configure and start the backend

In a PowerShell terminal:

```powershell
Set-Location backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` with your MongoDB connection string and a private JWT secret. Add Cloudinary credentials if you plan to upload images. Then start the API:

```powershell
npm run dev
```

The backend development script runs Nodemon; the API listens on port `5000` by default.

To insert local demo records, run `npm run seed` from `backend/` before starting the API. **The seeder deletes all existing users, products, and orders in the configured database before inserting its demo records. Do not run it against data you need to keep or against a production database.** The seeded demo accounts use the password configured locally via `SEED_DEMO_PASSWORD` in `backend/.env`; use them only for local testing.

### Install and start the frontend

In a second terminal, from the project directory:

```powershell
Set-Location frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Vite is configured to serve the frontend at `http://localhost:5173`. The default API URL points to `http://localhost:5000/api`.

### Other available scripts

| Directory | Command | Purpose |
| --- | --- | --- |
| `backend/` | `npm start` | Start the API with Node.js |
| `backend/` | `npm run seed` | Destructively reset the configured database collections and insert demo records |
| `frontend/` | `npm run build` | Create the production frontend build |
| `frontend/` | `npm run preview` | Preview the production build locally |
| `frontend/` | `npm run lint` | Run ESLint on the frontend |

No automated test script is defined in either package manifest. The repository includes a manual walkthrough in [`TESTING_GUIDE.md`](./TESTING_GUIDE.md).

## Environment Variables

Create local `.env` files from the checked-in examples. Do not commit credentials; both backend and frontend `.env` files are ignored by `.gitignore`.

### Backend: `backend/.env`

```dotenv
NODE_ENV=development
PORT=5000

# Local example; use your own MongoDB Atlas or replica-set URI if preferred.
MONGO_URI=mongodb://127.0.0.1:27017/agrilink

# Required: use a long, random, private value.
JWT_SECRET=replace_with_a_private_random_secret
JWT_EXPIRE=30d

# CORS origin allowed to call the API.
CLIENT_URL=http://localhost:5173

# Required only when running npm run seed; use a local-only value.
SEED_DEMO_PASSWORD=replace_with_a_local_demo_password

# Required only when uploading product images to Cloudinary.
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

`MONGO_URI` and `JWT_SECRET` are required for normal backend operation. `PORT`, `NODE_ENV`, `JWT_EXPIRE`, and `CLIENT_URL` have defaults in the backend code. `SEED_DEMO_PASSWORD` is required only when running `npm run seed`; it sets the password for the local demo accounts. The three Cloudinary values are required when processing image uploads; they are not needed for product operations that do not upload files.

Generate a secret locally, for example:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend: `frontend/.env`

```dotenv
VITE_API_URL=http://localhost:5000/api
```

`VITE_API_URL` is optional; the frontend uses the same URL as its fallback. Vite exposes `VITE_` variables to browser code, so do not put secrets in frontend environment variables.

## API Reference

All routes below are prefixed with `/api`. Protected endpoints expect `Authorization: Bearer <token>`. JSON responses generally include a `success` field and, on success, endpoint-specific `data` and/or pagination fields.

### Health

| Method | Endpoint | Description | Authentication | Role |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | API health check | No | Any |

### Authentication and profile

| Method | Endpoint | Description | Authentication | Role |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a consumer or farmer and return a JWT | No | Public; `consumer` or `farmer` |
| `POST` | `/api/auth/login` | Sign in and return a JWT | No | Public |
| `GET` | `/api/auth/me` | Get the authenticated user's profile | Yes | Any authenticated user |
| `PUT` | `/api/auth/me` | Update profile fields and/or location | Yes | Any authenticated user |

### Products

| Method | Endpoint | Description | Authentication | Role |
| --- | --- | --- | --- | --- |
| `GET` | `/api/products` | List active products; supports `search`, `category`, `minPrice`, `maxPrice`, `isOrganic`, `page`, and `limit` query parameters | No | Any |
| `GET` | `/api/products/nearby` | Find active products near `lng` and `lat`; optional `distance` (km, default `25`) and `category` | No | Any |
| `GET` | `/api/products/my-products` | List the signed-in farmer's products | Yes | Farmer |
| `POST` | `/api/products` | Create a product listing; accepts multipart image files under `images` | Yes | Farmer |
| `GET` | `/api/products/:id` | Get product details and seller information | No | Any |
| `PUT` | `/api/products/:id` | Update a product listing; the farmer must own it | Yes | Owning farmer |
| `DELETE` | `/api/products/:id` | Delete a listing | Yes | Owning farmer or admin |

### Orders

| Method | Endpoint | Description | Authentication | Role |
| --- | --- | --- | --- | --- |
| `POST` | `/api/orders` | Place an order with one or more product items and a shipping address | Yes | Consumer |
| `GET` | `/api/orders/my-orders` | List the signed-in consumer's orders | Yes | Consumer |
| `GET` | `/api/orders/farmer-orders` | List orders containing products sold by the signed-in farmer | Yes | Farmer |
| `GET` | `/api/orders/:id` | Get an order if the requester placed it, is a farmer involved in it, or is an admin | Yes | Consumer/order owner, involved farmer, or admin |
| `PUT` | `/api/orders/:id/status` | Update fulfillment status; the farmer must be involved in the order | Yes | Involved farmer or admin |

### Farmer profiles

| Method | Endpoint | Description | Authentication | Role |
| --- | --- | --- | --- | --- |
| `GET` | `/api/users/farmers/nearby` | Find active farmer profiles near `lng` and `lat`; optional `distance` in km (default `25`) | No | Any |
| `GET` | `/api/users/farmers/:id` | Get a public farmer profile by user ID | No | Any |

The order API records payment method and payment status fields, but does not call an external payment provider. The `online` payment method is therefore not a completed online-payment flow.

## Database Design

The backend defines three Mongoose models: `User`, `Product`, and `Order`.

| Model | Important fields and behavior |
| --- | --- |
| `User` | `name`, unique lowercase `email`, password hash, `role` (`farmer`, `consumer`, or `admin`), `phone`, `farmName`, `address`, GeoJSON `location`, `avatar`, `isVerified`, and `isActive`. Passwords have a six-character minimum, are hashed with `bcryptjs` before save, and are excluded from normal queries and JSON output. |
| `Product` | `farmer` references a `User`; listing fields include `name`, `description`, `category`, `price`, `unit`, `quantityAvailable`, image URL array, `isOrganic`, `harvestDate`, GeoJSON `location`, and `status`. Category and unit values are enumerated; price and quantity cannot be negative. |
| `Order` | `consumer` references a `User`; `items` is an embedded array with references to `Product` and the selling farmer, plus name/price/unit/quantity snapshots. Includes required shipping address fields, totals, payment method/status, order status, and status history. An order must contain at least one item and item quantity must be at least one. |

`User.location` and `Product.location` use GeoJSON `Point` values with coordinate order `[longitude, latitude]` and `2dsphere` indexes. Orders can contain items from multiple farmers. Order creation adjusts stock and creates the order within a MongoDB transaction.

```mermaid
erDiagram
    USER ||--o{ PRODUCT : lists
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : references
    USER ||--o{ ORDER_ITEM : fulfills

    USER {
        ObjectId _id
        string name
        string email
        string role
        object address
        GeoJSON location
    }
    PRODUCT {
        ObjectId _id
        ObjectId farmer
        string name
        string category
        number price
        number quantityAvailable
        string status
    }
    ORDER {
        ObjectId _id
        ObjectId consumer
        array items
        object shippingAddress
        number totalAmount
        string orderStatus
    }
    ORDER_ITEM {
        ObjectId product
        ObjectId farmer
        string name
        number price
        number quantity
    }
```

`ORDER_ITEM` is a conceptual view of the embedded order subdocument, not a separate MongoDB collection.

## Product Image Uploads

The product form previews selected images in the browser and submits them as multipart `FormData`. The backend Multer middleware stores the incoming file buffers in memory, allows up to five images per request (5 MB each; JPG, JPEG, PNG, or WEBP), then uploads each buffer to Cloudinary. The resulting secure URLs are saved in the product's `images` array in MongoDB.

```mermaid
sequenceDiagram
    actor User
    participant UI as React product form
    participant API as Express / Multer
    participant Cloudinary
    participant DB as MongoDB
    User->>UI: Select images
    UI->>UI: Show local previews
    UI->>API: Submit product fields and images as FormData
    API->>API: Validate file type and size; keep buffers in memory
    API->>Cloudinary: Upload image buffers
    Cloudinary-->>API: Return secure image URLs
    API->>DB: Save listing with image URLs
    DB-->>UI: Return created or updated product
```

Cloudinary credentials are required only when files are uploaded. An image upload request fails with a configuration error if those credentials are missing.

## Location-Based Discovery

The browser's Geolocation API obtains a visitor's coordinates after permission is granted. The frontend sends latitude, longitude, and a radius to `/api/products/nearby`. MongoDB uses the product GeoJSON `Point` and `2dsphere` index with a `$near` query; the API converts the radius from kilometers to meters. The endpoint defaults to 25 km and returns up to 50 products. The nearby page lets users adjust its radius from 1 to 100 km.

Farmers can capture coordinates at registration and when creating a product. If a listing is created without explicit coordinates, the backend uses the farmer's profile coordinates when available. `/api/users/farmers/nearby` also supports nearby farmer profile queries.

The project does not include Leaflet or another map-rendering library: location support is geospatial search and nearby product discovery, not an interactive map.

## Screenshots and Demo

No screenshots or deployed demo URL are present in the repository at the time this README was written.

<!-- TODO: Add genuine screenshots of the home page, product browsing, nearby discovery, farmer dashboard, and order flow after capturing them. -->

**Live demo:** TODO — add a deployed URL if/when one is available.

## Security

- Passwords are hashed with `bcryptjs`; the password field is excluded from default user queries and JSON serialization.
- JWTs are signed with `JWT_SECRET` and checked by protected API routes. The frontend stores the token in `localStorage` and attaches it as a Bearer token.
- `protect` and `authorize` middleware enforce authentication and role restrictions; product and order controllers check ownership or involvement where applicable.
- `express-validator` validates registration, login, product creation, order creation, and nearby-product query input. Mongoose schemas also define field validation.
- Helmet sets HTTP security headers; `express-mongo-sanitize` sanitizes request data; login and registration are rate-limited to 50 requests per 15 minutes.
- CORS uses `CLIENT_URL`; request body parsing is limited to 10 KB for JSON requests.
- The centralized error handler omits stack traces in production mode. Development responses may include stack information.
- Secrets belong in local/deployment environment configuration, not source control. The frontend must contain no private credentials.

This list describes implemented measures; it is not a security certification or a substitute for a production security review.

## Known Limitations and Future Work

The following are **not represented as completed features**:

- Payment processing: integrate and verify a payment provider before enabling real online payments.
- Admin experience: add an admin account-management and moderation workflow if required.
- Maps: add an interactive map UI if map-based browsing is desired.
- Automated tests: add API and frontend tests; current package scripts do not define a test runner.
- Screenshots and public deployment: capture real application screens and add a verified demo URL when available.
- Production readiness: review configuration, error handling, logging, deployment settings, and transaction behavior for the target infrastructure.

## Contributing

Contributions are welcome. A typical workflow:

1. Fork the repository and create a focused branch from the default branch.
2. Make a change that stays within the issue or feature scope.
3. Run the frontend linter (`npm run lint` from `frontend/`) and production build (`npm run build` from `frontend/`); manually verify backend changes against the documented API.
4. Open a pull request describing the change, how it was verified, and any relevant screenshots or API examples.

Please do not include `.env` files, API keys, passwords, or other credentials in commits.

## License

There is no repository-level `LICENSE` file at present. The repository owner should choose an appropriate license and add its corresponding `LICENSE` file before publishing or accepting reuse. The license metadata in a package manifest is not a substitute for a repository license.

## Author

**Ayush Verma**

- GitHub: [AyushVerma2003](https://github.com/AyushVerma2003)
- LinkedIn: [Ayush Verma](https://www.linkedin.com/in/ayush-verma-3437453b9?utm_source=share_via&utm_content=profile&utm_medium=member_android)
