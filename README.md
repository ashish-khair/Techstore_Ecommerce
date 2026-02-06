# TechStore - E-Commerce Store

A full-stack e-commerce application with cart management, checkout, discount system, and admin dashboard.

## Tech Stack

- **Backend:** .NET 10 Web API
- **Frontend:** Angular 17 (Standalone Components, Signals)
- **Data Store:** In-memory (thread-safe ConcurrentDictionary)

## Features

### Customer Features
- Browse products
- Add/remove items from cart
- Checkout with optional discount code
- Automatic discount code generation for every 5th order (10% off)

### Admin Features
- View store statistics (revenue, items sold, orders)
- View all discount codes and their usage status
- View order history
- Generate discount codes manually

## Quick Start

### Prerequisites
- .NET 10 SDK
- Node.js 18+ and npm

### Backend

```bash
cd ECommerceApi
dotnet run
```

Backend runs at `http://localhost:5000`

### Frontend

```bash
cd ecommerce-frontend
npm install
npm start
```

Frontend runs at `http://localhost:4200`

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/products` | GET | List all products |
| `/api/products/{id}` | GET | Get product by ID |
| `/api/cart` | GET | Get current cart |
| `/api/cart/add` | POST | Add item to cart |
| `/api/cart/remove/{productId}` | DELETE | Remove item from cart |
| `/api/cart/update` | PUT | Update item quantity |
| `/api/cart/clear` | DELETE | Clear cart |
| `/api/checkout` | POST | Process checkout |
| `/api/admin/stats` | GET | Get store statistics |
| `/api/admin/orders` | GET | Get all orders |
| `/api/admin/generate-discount` | POST | Generate discount code |

## Running Tests

```bash
cd ECommerceApi.Tests
dotnet test
```

37 unit tests covering:
- Cart operations (add, remove, update, clear)
- Discount code generation and validation
- Checkout process and nth order logic
- In-memory store thread safety

## Project Structure

```
e_commerce/
├── ECommerceApi/           # .NET 10 Backend
│   ├── Controllers/        # API endpoints
│   ├── Models/            # Data models & DTOs
│   ├── Services/          # Business logic
│   └── Data/              # In-memory store
├── ECommerceApi.Tests/     # Unit tests
├── ecommerce-frontend/     # Angular 17 Frontend
│   └── src/app/
│       ├── components/    # UI components
│       ├── services/      # API services
│       └── models/        # TypeScript interfaces
├── DECISIONS.md           # Design decisions
└── README.md              # This file
```

## Discount System

The discount system works as follows:

1. Every 5th order automatically generates a 10% discount code
2. Discount codes are single-use
3. Users see their generated code on the checkout success screen
4. Codes can be applied at checkout for the next purchase
5. Admin can view all codes and their usage status

## Design Decisions

See [DECISIONS.md](./DECISIONS.md) for detailed architectural decisions.
