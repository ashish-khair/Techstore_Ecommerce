// Order and checkout models matching the backend API
export interface Order {
    id: number;
    orderNumber: string;
    items: OrderItem[];
    subtotal: number;
    discountAmount: number;
    discountCodeUsed: string | null;
    total: number;
    createdAt: string;
    status: string;
}

export interface OrderItem {
    productId: number;
    productName: string;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
}

export interface CheckoutRequest {
    cartId: string;
    discountCode?: string;
}

export interface CheckoutResponse {
    success: boolean;
    message: string;
    order: Order | null;
    generatedDiscountCode: string | null;
}

export interface StoreStatistics {
    totalItemsPurchased: number;
    totalRevenue: number;
    totalOrdersCount: number;
    discountCodes: DiscountCodeInfo[];
    totalDiscountsGiven: number;
}

export interface DiscountCodeInfo {
    code: string;
    discountPercentage: number;
    isUsed: boolean;
    createdAt: string;
}
