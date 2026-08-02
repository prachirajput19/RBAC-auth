# Experiment 3 — Role-Based Authentication & Route Protection

Full-stack implementation (Node/Express backend + React frontend) covering:
JWT authentication, RBAC, protected routes, Axios interceptors, and
role-based conditional rendering.

## Structure
```
experiment3-auth-rbac/
├── backend/
│   ├── data/            # users.js (seed users), permissions.js (RBAC map)
│   ├── middleware/      # auth.js (authenticate, authorizeRoles, authorizePermission)
│   ├── routes/          # auth.js (login/refresh/logout/me), posts.js (RBAC-gated CRUD)
│   ├── utils/           # tokens.js (JWT sign/verify helpers)
│   ├── server.js
│   └── .env
└── frontend/
    ├── src/
    │   ├── api/axiosInstance.js      # request/response interceptors + refresh logic
    │   ├── context/AuthContext.js    # login/logout, hasRole, hasPermission
    │   ├── components/ProtectedRoute.js
    │   ├── components/Navbar.js
    │   └── pages/ (Home, Login, Dashboard, Admin, Unauthorized)
    └── .env
```

## Setup

### Backend
```bash
cd backend
npm install
npm start
```
Runs on http://localhost:5000

### Frontend
```bash
cd frontend
npm install
npm start
```
Runs on http://localhost:3000

## Demo accounts
| Email             | Password  | Role   |
|-------------------|-----------|--------|
| admin@demo.com    | admin123  | admin  |
| editor@demo.com   | editor123 | editor |
| viewer@demo.com   | viewer123 | viewer |

## How each concept from the experiment maps to the code

1. **Authentication vs Authorization** — `authenticate` verifies identity (valid JWT);
   `authorizeRoles` / `authorizePermission` decide what that identity can do.
2. **JWT structure/flow** — `backend/utils/tokens.js` signs access + refresh tokens;
   payload includes `userId`, `role`, `name`.
3. **Token storage** — frontend stores tokens in `localStorage` for simplicity
   (README notes the HTTP-only cookie tradeoff from the theory section).
4. **Axios interceptors** — `frontend/src/api/axiosInstance.js` attaches the
   access token to every request and auto-refreshes on a 401.
5. **Token expiry & refresh** — access tokens expire in 15m; `/api/auth/refresh`
   issues a new one using the refresh token; the response interceptor handles
   this transparently and retries the failed request.
6. **RBAC** — `backend/data/permissions.js` defines role → allowed actions;
   `backend/middleware/auth.js` enforces it on `posts.js` routes.
7. **Protected routes (React)** — `frontend/src/components/ProtectedRoute.js`
   redirects unauthenticated users to `/login` and unauthorized roles to
   `/unauthorized`.
8. **Conditional rendering** — `Dashboard.js` shows the "Add Post" form only to
   roles with `create` permission, and the "Delete" button only to `admin`;
   `Navbar.js` shows the Admin Panel link only to `admin`.
9. **Secure frontend architecture** — centralized API layer (axiosInstance),
   centralized auth state (AuthContext), route guards, and role-gated UI
   together form the defense-in-depth layers described in the theory.

## Note on token storage
For a production system, prefer HTTP-only cookies for the refresh token
(and ideally the access token) to mitigate XSS, as covered in the "Token
Storage and Security Considerations" section of the experiment. This demo
uses `localStorage` to keep the client code simple and self-contained.
