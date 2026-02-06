import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Cart, AddToCartRequest } from '../models/cart.model';
import { CheckoutRequest, CheckoutResponse } from '../models/order.model';
import { getCartId, clearCartId } from './cart-id.interceptor';

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private readonly apiUrl = 'http://localhost:5000/api';

    // Reactive cart state using signals
    private cartSignal = signal<Cart | null>(null);

    // Computed values for easy access
    cart = this.cartSignal.asReadonly();
    itemCount = computed(() => this.cartSignal()?.totalItems ?? 0);
    subtotal = computed(() => this.cartSignal()?.subtotal ?? 0);

    constructor(private http: HttpClient) {
        // Load cart on service initialization
        this.loadCart();
    }

    /**
     * Loads the current cart from the backend.
     */
    loadCart(): void {
        this.http.get<Cart>(`${this.apiUrl}/cart`).subscribe({
            next: cart => this.cartSignal.set(cart),
            error: err => console.error('Failed to load cart:', err)
        });
    }

    /**
     * Adds an item to the cart.
     */
    addItem(productId: number, quantity: number = 1): Observable<Cart> {
        const request: AddToCartRequest = { productId, quantity };
        return this.http.post<Cart>(`${this.apiUrl}/cart/add`, request).pipe(
            tap(cart => this.cartSignal.set(cart))
        );
    }

    /**
     * Removes an item from the cart.
     */
    removeItem(productId: number): Observable<Cart> {
        return this.http.delete<Cart>(`${this.apiUrl}/cart/remove/${productId}`).pipe(
            tap(cart => this.cartSignal.set(cart))
        );
    }

    /**
     * Updates the quantity of an item in the cart.
     */
    updateQuantity(productId: number, quantity: number): Observable<Cart> {
        const request: AddToCartRequest = { productId, quantity };
        return this.http.put<Cart>(`${this.apiUrl}/cart/update`, request).pipe(
            tap(cart => this.cartSignal.set(cart))
        );
    }

    /**
     * Clears all items from the cart.
     */
    clearCart(): Observable<Cart> {
        return this.http.delete<Cart>(`${this.apiUrl}/cart/clear`).pipe(
            tap(cart => this.cartSignal.set(cart))
        );
    }

    /**
     * Processes checkout with optional discount code.
     */
    checkout(discountCode?: string): Observable<CheckoutResponse> {
        const cartId = getCartId();
        const request: CheckoutRequest = {
            cartId: cartId || '',
            discountCode
        };

        return this.http.post<CheckoutResponse>(`${this.apiUrl}/checkout`, request).pipe(
            tap(response => {
                if (response.success) {
                    // Clear cart state after successful checkout
                    this.cartSignal.set(null);
                    clearCartId();
                }
            })
        );
    }
}
