# CodeAlpha_Ecommerce

A simple full-stack E-commerce store built for the CodeAlpha Full Stack Development Internship (Task 1).

## Features
- Product listing with 6 sample products
- Product cart (add/remove/update quantity)
- User registration & login
- Order processing / checkout
- Order history per user

## Tech Stack
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Data storage:** In-memory (for demo simplicity — swap for MongoDB/PostgreSQL in production)

## How to Run
```bash
npm install
npm start
```
Then open `http://localhost:3000` in your browser.

## Project Structure
```
CodeAlpha_Ecommerce/
├── server.js          # Express backend & REST API
├── package.json
└── public/
    ├── index.html      # Frontend markup
    ├── style.css        # Styling
    └── app.js           # Frontend logic (fetch API calls)
```

## API Endpoints
| Method | Endpoint              | Description            |
|--------|-----------------------|-------------------------|
| POST   | /api/register         | Register a new user     |
| POST   | /api/login             | Login existing user      |
| GET    | /api/products           | Get all products          |
| GET    | /api/products/:id        | Get single product         |
| POST   | /api/orders              | Place a new order           |
| GET    | /api/orders/:userId        | Get orders for a user         |

---
Built by Piyush Ratan as part of the CodeAlpha Full Stack Development Internship.
