# K-cartz Frontend

React frontend for **K-cartz**, an online K-pop merchandise shop. It runs entirely on the
[K-cartz Backend](https://github.com/JamaicaI/kcartz-backend) REST API (NestJS + TypeORM + MySQL + JWT).

Optional bonus component of the **ITEC 116** final project, Cavite State University – Imus Campus.
**Author:** Jamaica Icaro (BSIT 4D)

## Features

| Page | Who | API endpoints used |
|---|---|---|
| Shop | Everyone | `GET /categories`, `GET /products?categoryId=&search=` |
| Register / Log in | Guests | `POST /auth/register`, `POST /auth/login`, `GET /auth/profile` |
| Cart and checkout | Logged-in users | `POST /orders` |
| My Orders | Logged-in users | `GET /orders/my`, `PATCH /orders/:id/cancel` |
| Admin: Products | Admin | `POST /products`, `PATCH /products/:id`, `PATCH /products/:id/stock`, `DELETE /products/:id` |
| Admin: Categories | Admin | `POST /categories`, `DELETE /categories/:id` |
| Admin: Orders | Admin | `GET /orders?status=`, `PATCH /orders/:id/status`, `DELETE /orders/:id` |

- The JWT from login is saved in the browser and sent as `Authorization: Bearer <token>` on every request.
- The cart is kept in the browser until checkout. The server checks stock and computes the real total.
- Error messages from the API (validation, 401, 403, 409) are shown on screen.

## Tech Stack

React 19, React Router 7, Vite 8, plain CSS. All API calls are in `src/api.js`.

## How to Run

1. **Start the backend first.** MySQL in XAMPP, then `npm run start:dev` in `kcartz-backend` (port 3000).
2. **Install and start the frontend** in this folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open **http://localhost:5173**.

The API address defaults to `http://localhost:3000`. To change it, copy `.env.example` to `.env` and edit `VITE_API_URL`.

## Project Structure

```
src/
├── api.js              # every call to the NestJS API
├── auth.jsx            # login state and JWT storage
├── cart.jsx            # cart state
├── App.jsx             # routes and route protection
├── components/         # Header, Alert, StatusBadge, ProductImage
└── pages/              # Shop, Cart, Login, Register, MyOrders, Admin
```
