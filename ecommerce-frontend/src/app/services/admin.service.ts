import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { StoreStatistics, Order } from '../models/order.model';

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private readonly apiUrl = 'http://localhost:5000/api';

    // Reactive state for admin data
    private statsSignal = signal<StoreStatistics | null>(null);
    private ordersSignal = signal<Order[]>([]);

    stats = this.statsSignal.asReadonly();
    orders = this.ordersSignal.asReadonly();

    constructor(private http: HttpClient) { }

    /**
     * Loads store statistics from the backend.
     */
    loadStats(): Observable<StoreStatistics> {
        return this.http.get<StoreStatistics>(`${this.apiUrl}/admin/stats`).pipe(
            tap(stats => this.statsSignal.set(stats))
        );
    }

    /**
     * Loads all orders from the backend.
     */
    loadOrders(): Observable<Order[]> {
        return this.http.get<Order[]>(`${this.apiUrl}/admin/orders`).pipe(
            tap(orders => this.ordersSignal.set(orders))
        );
    }

    /**
     * Generates a discount code for a specific order.
     */
    generateDiscount(orderNumber?: number, force: boolean = false): Observable<any> {
        return this.http.post(`${this.apiUrl}/admin/generate-discount`, {
            orderNumber,
            force
        });
    }
}
