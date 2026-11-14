# Profilix 🌍 — Global Personalities & Directory Platform

Profilix is a modern, full-stack directory platform that lets users explore, search, and bookmark influential personalities, organizations, AI tools, and global icons across diverse domains.

---

## 🌟 Key Features

- **Full-Stack Architecture**: Express.js REST API with an embedded SQLite database (`node:sqlite`).
- **User Authentication**: Secure signup and sign-in with password hashing (`bcryptjs`) and JSON Web Tokens (`jsonwebtoken`).
- **Dynamic Personality Directory**: Categorized exploration for AI tools, actors, actresses, scientists, athletes, companies, e-commerce, musicians, politicians, vloggers, and writers.
- **Search & Filter**: Real-time client-side and server-side search across all categories.
- **Personalized Bookmarks**: Authenticated users can save, retrieve, and delete favorite personality profiles and links.
- **Responsive Modern UI**: Complete dark mode toggle, animated hero headers, modal dialogs, and SVG avatar fallbacks.

---

## 📁 Project Structure

```text
prefilix/
├── backend/
│   ├── data/                 # SQLite database storage (profilix.db)
│   ├── src/
│   │   ├── middleware/       # JWT auth middleware
│   │   ├── routes/           # REST routes (auth, people, bookmarks, stats)
│   │   ├── app.js            # Express application & static file serving
│   │   ├── db.js             # SQLite schema, migrations & seed data
│   │   └── server.js         # HTTP server entry point
│   ├── .env                  # Environment configuration
│   └── package.json          # Node dependencies & npm scripts
├── frontend/
│   ├── assets/
│   │   ├── css/              # Stylesheets
│   │   ├── js/
│   │   │   └── api.js        # Profilix client API & auth helper
│   │   └── style.css         # Master styling & responsive themes
│   ├── actor.html            # Actors directory
│   ├── actress.html          # Actresses directory
│   ├── ai.html               # Global AI tools directory
│   ├── athletes.html         # Athletes directory
│   ├── company.html          # Global companies directory
│   ├── ecommerce.html        # E-commerce platforms
│   ├── home.html             # Sign In portal
│   ├── index.html            # Main dashboard & category catalog
│   ├── musicians.html        # Musicians & labels directory
│   ├── politicians.html      # Politicians directory
│   ├── register.html         # Account creation portal
│   ├── scientists.html       # Scientists directory
│   ├── vloggers.html         # Vloggers & digital creators
│   └── writers.html          # Renowned writers directory
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18.0.0 or later (v22+ recommended for native SQLite support)
- **npm**: v8.0.0 or later

### 2. Run the Application
Navigate to the `backend` folder and start the server:

```bash
cd backend
npm start
```

Or for automatic reload during development:

```bash
npm run dev
```

### 3. Open in Browser
Once started, visit:
👉 **http://localhost:5000**

The Express server serves both the frontend web pages and the REST API from the same port.

---

## 📡 REST API Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Login user and obtain JWT token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | **Yes** |
| `GET` | `/api/people/categories` | List all categories with item counts | No |
| `GET` | `/api/people` | Query items with `?category=` & `?search=` | No |
| `GET` | `/api/people/:id` | Get details for a single personality | No |
| `POST` | `/api/people` | Create a new personality profile | **Yes** |
| `GET` | `/api/bookmarks` | Retrieve user's saved bookmarks | **Yes** |
| `POST` | `/api/bookmarks` | Save a new bookmark | **Yes** |
| `DELETE` | `/api/bookmarks/:id` | Remove a saved bookmark | **Yes** |
| `GET` | `/api/health` | Server health and uptime check | No |
| `GET` | `/api/stats` | Database item statistics | No |
