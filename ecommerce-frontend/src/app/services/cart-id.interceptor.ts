import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';

const CART_ID_KEY = 'ecommerce_cart_id';
const CART_ID_HEADER = 'X-Cart-Id';

/**
 * HTTP interceptor that handles cart ID tracking.
 * Sends the cart ID in request headers and stores it from responses.
 */
export const cartIdInterceptor: HttpInterceptorFn = (req, next) => {
    // Get cart ID from local storage
    const cartId = localStorage.getItem(CART_ID_KEY);

    // Clone request and add cart ID header if available
    let modifiedReq = req;
    if (cartId && req.url.includes('/api/')) {
        modifiedReq = req.clone({
            setHeaders: { [CART_ID_HEADER]: cartId }
        });
    }

    return next(modifiedReq).pipe(
        tap(event => {
            // Check for cart ID in response headers
            if ('headers' in event) {
                const responseCartId = event.headers.get(CART_ID_HEADER);
                if (responseCartId) {
                    localStorage.setItem(CART_ID_KEY, responseCartId);
                }
            }
        })
    );
};

/**
 * Gets the current cart ID from local storage.
 */
export function getCartId(): string | null {
    return localStorage.getItem(CART_ID_KEY);
}

/**
 * Clears the cart ID from local storage (e.g., after checkout).
 */
export function clearCartId(): void {
    localStorage.removeItem(CART_ID_KEY);
}
