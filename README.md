# Wanderlust - Premium MERN Travel Booking Platform

Wanderlust is a high-fidelity, production-ready full-stack MERN travel booking application inspired by Airbnb. Built with visual storytelling in mind, it delivers a cinematic, highly interactive exploration experience with physical trailing cursors, 3D hover card tilts, mouse-follow parallax, and seamless role-based workflows for Explorers, Hosts, and Administrators.

---

## 🌟 Visual Motion & Interaction Showcase

*   **Jelly Trailing Cursor:** An elastic physics-based custom trailing pointer equipped with variable scale vectors that stretch dynamically depending on movement velocity and color-invert over high-contrast fields.
*   **3D Tactile Stays Cards:** Interactive property stays cards that tilt smoothly in 3D space toward the pointer by normalising relative mouse coordinates relative to the card geometry bounds.
*   **Mouse-Follow Parallax Hero:** A cinematic, layered Taj Mahal Sunrise hero header that shifts depth layers organically with pointer tracking.
*   **Intersection stats Counters:** Real-time numerical statistics count-up animations triggered on scroll-intersection.
*   **Morphing Header Navigation:** A sticky header that drops height from `80px` to `64px` and blends seamlessly into a glassmorphic blur when scrolled.

---

## 🛡️ Enterprise Security Stack

The Node/Express backend incorporates robust security standards to block modern web vulnerabilities:
*   **Helmet Headers:** Secures the application by configuring secure HTTP headers.
*   **NoSQL Injection Blocking:** Employs `express-mongo-sanitize` to strip prohibited queries starting with `$` or `.`.
*   **Brute-Force Rate Limiting:** Enforces `express-rate-limit` to restrict excessive IP requests.
*   **Input Sanitization:** Uses `express-validator` to parse and confirm payload formatting.

---

## 💻 Tech Stack

### Frontend Client
*   **React (v19) + Vite:** Highly responsive, single-page client framework.
*   **Framer Motion:** Handles route animations, spring dynamics, and elastic page transforms.
*   **React Router DOM:** client-side page routing.
*   **Leaflet Maps:** Displays stay coordinates dynamically on an interactive, responsive map.
*   **Plain CSS (NO Tailwind):** Curated design tokens, warm white surfaces, and dark mode theme toggles.

### Backend Server
*   **Node.js + Express.js:** Modular controller-route-middleware backend structure.
*   **MongoDB + Mongoose:** Unified schemas and database connection controls.
*   **Multer + Cloudinary:** Cloud image upload config hooks.
*   **JWT Sessions:** Secure bcryptjs password hashing and token validation.

---

## ⚙️ Environment Variables Config

Create a `.env` file at the root or within the `/server` folder to configure the backend:

```env
# Server Port
PORT=8000

# Local & Cloud Databases
MONGO_URI=your_local_mongodb_uri
ATLASDB_URL=your_mongodb_atlas_connection_string

# JWT & Session Secrets
JWT_SECRET=your_jwt_auth_secret_key
SECRET=your_fallback_render_secret_key

# Cloudinary Stays Upload API Keys
CLOUD_NAME=your_cloudinary_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_secret
```

---

## 🚀 Local Installation & Startup Guide

Follow these steps to run both services concurrently on your local machine:

### 1. Initialize Backend API Server
```bash
cd server
npm install      # Installs all security & database packages
npm run dev      # Starts nodemon watching live changes on port 8000
```

### 2. Initialize Frontend Client
```bash
cd client
npm install      # Installs React, Framer Motion, and Leaflet
npm run dev      # Spins up Vite hot-reload server on port 5173
```

Now navigate your browser to **[http://localhost:5173/](http://localhost:5173/)** to explore the project!

---

## ☁️ Cloud Deployment Configuration

### 1. Netlify Deployment (Frontend Client)
1. **Repository Setup:** Link your GitHub repo to Netlify.
2. **Build Settings:**
   * **Base Directory:** `client`
   * **Build Command:** `npm run build`
   * **Publish Directory:** `client/dist`
3. **Redirects Support:** We have predefined [client/public/_redirects](file:///Users/shubhangpratapsingh/wanderlust/client/public/_redirects) to copy into `client/dist/` on compilation. This maps all single-page sub-routes (`/explore`, `/dashboard`) to `index.html` preventing `404 page not found` errors.

### 2. Render Deployment (Backend Server)
1. **Repository Setup:** Create a new **Web Service** on Render linked to your repository.
2. **Build Settings:**
   * **Root Directory:** `server`
   * **Build Command:** `npm install`
   * **Start Command:** `node app.js`
3. **Connection variables:** Add your Atlas connection string under `ATLASDB_URL` and secrets under `SECRET` within the Render dashboard's environment parameters.
