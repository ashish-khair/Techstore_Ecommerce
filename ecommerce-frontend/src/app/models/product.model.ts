// Product model matching the backend API
export interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    stockQuantity: number;
}
