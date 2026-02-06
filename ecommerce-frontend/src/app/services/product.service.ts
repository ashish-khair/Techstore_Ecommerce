import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private readonly apiUrl = 'http://localhost:5000/api';

    // Reactive product state using signals
    private productsSignal = signal<Product[]>([]);
    products = this.productsSignal.asReadonly();

    constructor(private http: HttpClient) {
        this.loadProducts();
    }

    /**
     * Loads all products from the backend.
     */
    loadProducts(): void {
        this.http.get<Product[]>(`${this.apiUrl}/products`).subscribe({
            next: products => this.productsSignal.set(products),
            error: err => console.error('Failed to load products:', err)
        });
    }

    /**
     * Gets a single product by ID.
     */
    getProduct(id: number): Observable<Product> {
        return this.http.get<Product>(`${this.apiUrl}/products/${id}`);
    }
}
