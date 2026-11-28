# Billing Software - How Everything Works (Simple Explanation)

This document explains step-by-step how the Frontend and Backend communicate, how authentication works with cookies, and how the user interface is structured.

---

## 1. Quick Overview

- **Frontend**: Built with React 19, TypeScript, Vite, and Tailwind CSS. Runs on `http://localhost:5173`.
- **Backend**: Built with Express, TypeScript, and Prisma ORM connected to PostgreSQL. Runs on `http://localhost:5000`.
- **Authentication**: Pure **HTTP Cookie-based**. No JWT tokens are saved in browser `localStorage`.
- **Design Pattern**: Modern shadcn-style collapsible sidebar, full-width data tables, and slide-over **Offcanvas drawers** for creating new records.

---

## 2. How Login Works (Cookie-Based)

```
[ User types Email & Password ]
            │
            ▼
[ Frontend sends POST /api/auth/login ] (with credentials: 'include')
            │
            ▼
[ Backend checks MSSQL database ] (prisma.customer.findFirst)
            │
    Does password match?
   ├── No  ──► Returns 401 error ("Invalid credentials")
   └── Yes ──► Creates 2 JWT tokens:
                 1. Access Token (expires in 2 hours)
                 2. Refresh Token (expires in 7 days)
            │
            ▼
[ Backend sends response with Set-Cookie header ]
  - Cookie: token=... (HttpOnly, secure, sameSite: lax)
  - Cookie: refreshToken=... (HttpOnly, secure, sameSite: lax)
            │
            ▼
[ Browser automatically saves cookies ]
  - JavaScript CANNOT read these tokens (protects against XSS hackers).
  - Frontend only stores Customer Name & Email for UI display.
  - App unlocks the dashboard!
```

---

## 3. How Data Requests Work (Automatic Cookies)

Whenever you open Invoices, Customers, or Companies:

1. **Frontend calls API**: E.g., `fetch("http://localhost:5000/api/invoice", { credentials: "include" })`.
2. **Browser automatically attaches cookies**: You don't have to write code to pass headers. The browser sends the `token` cookie with the request.
3. **Backend Middleware (`AuthMiddleWare.ts`)**:
   - Reads `req.cookies.token`.
   - Checks if the signature is valid.
   - Attaches `req.user = { customerId, email }`.
4. **Backend sends data back**: The database returns the data and it displays on the screen.

---

## 4. How Silent Token Refresh Works (Automatic 401 Handling)

Tokens expire after 2 hours for safety. What happens when it expires while you are working?

```
[ Frontend requests data ] ──► [ Backend sees expired token ] ──► Returns HTTP 401
                                                                          │
[ Frontend intercepts 401 error ] ◄───────────────────────────────────────┘
            │
            ▼
[ Frontend automatically calls POST /api/auth/refresh ]
(Browser automatically includes the 7-day refreshToken cookie)
            │
            ▼
[ Backend verifies refresh cookie & issues new cookies ]
            │
            ▼
[ Frontend retries the original request ]
            │
            ▼
[ Success! User never notices any interruption ]
```

---

## 5. How Logout Works

1. User clicks **"Sign Out"** at the bottom of the sidebar.
2. Frontend calls `POST /api/auth/logout`.
3. Backend runs `res.clearCookie("token")` and `res.clearCookie("refreshToken")`.
4. Frontend removes customer details from memory.
5. The screen immediately flips back to the **Login** screen.

---

## 6. How the User Interface (UI) Works

### A. Gated Access (Only After Login)
- If you are **not logged in**: You only see the **Customer Sign In & Registration** box. No navigation, no forms, no tables.
- If you are **logged in**: The **Sidebar** and the selected dashboard page appear.

### B. Responsive Tables (Only the Table Scrolls)
- The outer webpage is locked to the screen (`h-screen overflow-hidden`).
- The page itself will **never scroll up and down**.
- Only the **data rows inside the table** scroll smoothly.
- The table header (`Invoice #`, `Customer`, `Date`, `Amount`) stays pinned at the top (`sticky top-0`) while scrolling.

### C. Offcanvas Drawer for Adding New Data
- Creating items does **not** clutter the main screen.
- By default, you only see the clean **List / Table** and an **"+ Add"** button.
- When you click **"+ Add Customer"**, **"+ Add Company"**, or **"+ Create Invoice"**:
  - A slide-over panel (Offcanvas) slides in smoothly from the right side of the screen.
  - You fill in the fields.
- **Fresh Form Guarantee**:
  - If you type something and click **Cancel**, the **[×]** button, or click outside, the form **completely resets**.
  - Reopening it will **always be fresh and empty**, never showing old canceled data.
- **No Hardcoded Defaults**:
  - Dropdowns start unselected (`-- Choose Company --`, `-- Choose Customer --`).
  - Invoice line items start completely blank so you choose your own items and prices.

### D. shadcn-Style Sidebar
- **Desktop**: Full sidebar (`w-64`) showing navigation items and customer profile. Can be collapsed into icon-only mode (`w-16`) using the top toggle button.
- **Mobile**: Hidden by default. Clicking the mobile hamburger button opens a smooth slide-out drawer with a backdrop.

---

## 7. Key Files Guide

| File Path | What It Does |
| :--- | :--- |
| `Backend/src/index.ts` | Starts Express server on port 5000, enables CORS credentials and cookie parser. |
| `Backend/src/controller/AuthController.ts` | Sets HTTP cookies on Login/Refresh, clears them on Logout, and returns user profile. |
| `Backend/src/middlerware/AuthMiddleWare.ts` | Checks `req.cookies.token` on incoming requests to make sure the user is logged in. |
| `Backend/src/service/AuthService.ts` | Finds customer in MSSQL via Prisma and signs JWT tokens. |
| `Frontend/src/services/api.ts` | All frontend API calls. Uses `credentials: 'include'`. Automatically refreshes on 401. No tokens in `localStorage`. |
| `Frontend/src/App.tsx` | Main app shell. Checks session cookie on start, gates views behind login, and manages sidebar toggle. |
| `Frontend/src/components/layout/Sidebar.tsx` | Collapsible shadcn-style left sidebar with Invoices, Customers, Companies, and Sign Out. |
| `Frontend/src/components/ui/Offcanvas.tsx` | Slide-over drawer component that opens from the right for adding/creating records. |
| `Frontend/src/components/forms/InvoiceForm.tsx` | Invoices list table + slide-over invoice generator with dynamic line items and auto-calculations. |
| `Frontend/src/components/forms/CustomerForm.tsx` | Customers directory table + slide-over drawer to add new customer accounts. |
| `Frontend/src/components/forms/CompanyForm.tsx` | Companies directory table + slide-over drawer to add new billing entities. |
| `Frontend/src/components/forms/LoginForm.tsx` | Clean login and customer registration form. |
| `Frontend/src/index.css` | Global styling. Enforces one single uniform sans-serif font across the entire app. |
