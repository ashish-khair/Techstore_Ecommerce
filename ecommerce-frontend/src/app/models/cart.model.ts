// Cart models matching the backend API
export interface CartItem {
    productId: number;
    productName: string;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
}

export interface Cart {
    cartId: string;
    items: CartItem[];
    createdAt: string;
    updatedAt: string;
    subtotal: number;
    totalItems: number;
}

export interface AddToCartRequest {
    productId: number;
    quantity: number;
}
