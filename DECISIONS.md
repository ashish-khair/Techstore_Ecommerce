# Design Decisions

This document outlines key architectural and implementation decisions made during the development of the e-commerce store.

---

## Decision: In-Memory Data Store with Thread-Safe Collections

**Context:** The application needs to store products, carts, orders, and discount codes without a database.

**Options Considered:**
- Option A: Simple Dictionary/List collections with manual locking
- Option B: ConcurrentDictionary with thread-safe atomic operations
- Option C: Third-party in-memory database like LiteDB

**Choice:** ConcurrentDictionary with atomic operations (Option B)

**Why:** 
- Built-in thread safety without external dependencies
- Atomic operations via `Interlocked.Increment` for order counting (critical for nth order discount logic)
- Simpler than manual locking and more performant than lock-based approaches
- Better for the assessment scope than adding database complexity

---

## Decision: Cart Identification via HTTP Headers

**Context:** Users need persistent cart sessions without authentication/login.

**Options Considered:**
- Option A: URL-based cart ID (e.g., /cart/abc123)
- Option B: Cookie-based tracking
- Option C: Custom HTTP header (X-Cart-Id) with localStorage on frontend
- Option D: Session-based server-side tracking

**Choice:** Custom HTTP header with localStorage (Option C)

**Why:**
- RESTful - keeps URLs clean and resource-focused
- Stateless on the server (no session management needed)
- Works seamlessly with Angular's HTTP interceptors for automatic header injection
- CORS-friendly with `WithExposedHeaders` configuration
- Trade-off: Requires JavaScript; falls back gracefully to new cart if localStorage unavailable

---

## Decision: Angular Signals for State Management

**Context:** Frontend needs reactive state management for cart and product data.

**Options Considered:**
- Option A: NgRx (full Redux-style state management)
- Option B: RxJS BehaviorSubjects with services
- Option C: Angular Signals (Angular 17+ feature)
- Option D: Simple component state with manual refresh

**Choice:** Angular Signals (Option C)

**Why:**
- Native Angular 17 feature - no additional dependencies
- Simpler than NgRx for this application's scope
- Automatic change detection optimization
- Computed signals for derived state (itemCount, subtotal)
- Better developer experience than manual BehaviorSubject management
- Trade-off: Newer API, but Angular 17 is the specified requirement

---

## Decision: Discount Code Generation on Checkout

**Context:** Discount codes should be generated automatically for every nth order.

**Options Considered:**
- Option A: Generate codes immediately after order count reaches nth (proactive)
- Option B: Generate codes during checkout response (reactive)
- Option C: Admin-only generation (manual)

**Choice:** Generate during checkout response (Option B)

**Why:**
- Immediate feedback to user who earned the discount
- Cleaner business logic - discount generation tied to successful order
- No background jobs or scheduled tasks needed
- Admin API exists as override for special cases
- Trade-off: Code is only shown once (at checkout); users must note it down

---

## Decision: Singleton InMemoryStore with Scoped Services

**Context:** DI registration strategy for data store and business services.

**Options Considered:**
- Option A: All singletons (shared state, shared services)
- Option B: Singleton store, scoped services
- Option C: All scoped (new instances per request)

**Choice:** Singleton InMemoryStore, Scoped services (Option B)

**Why:**
- InMemoryStore is inherently shared state - must be singleton
- Services are stateless and can be request-scoped for isolation
- Follows ASP.NET Core best practices for web applications
- Easier testing with scoped service boundaries
- Trade-off: Must ensure thread safety in singleton store (achieved via ConcurrentDictionary)

---

## Decision: Standalone Components in Angular

**Context:** Angular 17 offers both NgModule-based and Standalone component architectures.

**Options Considered:**
- Option A: Traditional NgModule-based architecture
- Option B: Standalone components throughout

**Choice:** Standalone components (Option B)

**Why:**
- Simpler project structure - no NgModule boilerplate
- Explicit imports per component improve code clarity
- Angular 17 default and recommended approach
- Faster compilation due to reduced module resolution
- Trade-off: Slightly more verbose imports per component, but more maintainable

---

## Decision: HTTP Interceptor for Cart ID Management

**Context:** Every API request needs the cart ID, and responses may update it.

**Options Considered:**
- Option A: Manual header injection in each service method
- Option B: Functional HTTP interceptor (Angular 17 style)
- Option C: Class-based HTTP interceptor (legacy style)

**Choice:** Functional HTTP interceptor (Option B)

**Why:**
- Angular 17 recommended approach using `withInterceptors()`
- Centralized logic - single point of maintenance
- Automatic handling for all API requests
- Cleaner and more testable than class-based interceptors
- Integrates seamlessly with `provideHttpClient()`
