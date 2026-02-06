import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Admin Dashboard</h1>
        <p class="subtitle">Store statistics and management</p>
      </div>
      
      @if (loading) {
        <div class="loading-state">
          <div class="spinner"></div>
          <p>Loading statistics...</p>
        </div>
      } @else if (adminService.stats()) {
        <div class="stats-grid">
          <div class="stat-card card">
            <div class="stat-icon">📦</div>
            <div class="stat-content">
              <span class="stat-value">{{ adminService.stats()?.totalItemsPurchased }}</span>
              <span class="stat-label">Items Purchased</span>
            </div>
          </div>
          
          <div class="stat-card card">
            <div class="stat-icon">💰</div>
            <div class="stat-content">
              <span class="stat-value">\${{ adminService.stats()?.totalRevenue?.toFixed(2) }}</span>
              <span class="stat-label">Total Revenue</span>
            </div>
          </div>
          
          <div class="stat-card card">
            <div class="stat-icon">🛒</div>
            <div class="stat-content">
              <span class="stat-value">{{ adminService.stats()?.totalOrdersCount }}</span>
              <span class="stat-label">Total Orders</span>
            </div>
          </div>
          
          <div class="stat-card card">
            <div class="stat-icon">🏷️</div>
            <div class="stat-content">
              <span class="stat-value">\${{ adminService.stats()?.totalDiscountsGiven?.toFixed(2) }}</span>
              <span class="stat-label">Total Discounts Given</span>
            </div>
          </div>
        </div>
        
        <div class="section">
          <h2>Discount Codes</h2>
          @if (adminService.stats()?.discountCodes?.length) {
            <div class="codes-table card">
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Discount</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  @for (code of adminService.stats()?.discountCodes; track code.code) {
                    <tr>
                      <td class="code-cell">{{ code.code }}</td>
                      <td>{{ code.discountPercentage }}%</td>
                      <td>
                        <span class="status-badge" [class.used]="code.isUsed">
                          {{ code.isUsed ? 'Used' : 'Active' }}
                        </span>
                      </td>
                      <td>{{ formatDate(code.createdAt) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <div class="empty-state card">
              <p>No discount codes generated yet.</p>
              <p class="hint">Discount codes are automatically generated every 5th order.</p>
            </div>
          }
        </div>
        
        <div class="section">
          <h2>Recent Orders</h2>
          @if (adminService.orders().length) {
            <div class="orders-list">
              @for (order of adminService.orders(); track order.id) {
                <div class="order-card card">
                  <div class="order-header">
                    <span class="order-number">{{ order.orderNumber }}</span>
                    <span class="order-status" [class]="order.status.toLowerCase()">
                      {{ order.status }}
                    </span>
                  </div>
                  
                  <div class="order-details">
                    <div class="detail">
                      <span class="label">Items</span>
                      <span class="value">{{ order.items.length }} products</span>
                    </div>
                    <div class="detail">
                      <span class="label">Subtotal</span>
                      <span class="value">\${{ order.subtotal.toFixed(2) }}</span>
                    </div>
                    @if (order.discountAmount > 0) {
                      <div class="detail discount">
                        <span class="label">Discount</span>
                        <span class="value">-\${{ order.discountAmount.toFixed(2) }}</span>
                      </div>
                    }
                    <div class="detail total">
                      <span class="label">Total</span>
                      <span class="value">\${{ order.total.toFixed(2) }}</span>
                    </div>
                  </div>
                  
                  <div class="order-footer">
                    <span class="order-date">{{ formatDate(order.createdAt) }}</span>
                    @if (order.discountCodeUsed) {
                      <span class="discount-used">Used: {{ order.discountCodeUsed }}</span>
                    }
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state card">
              <p>No orders yet.</p>
            </div>
          }
        </div>
        
        <button class="btn btn-secondary refresh-btn" (click)="refreshData()">
          ↻ Refresh Data
        </button>
      }
    </div>
  `,
  styles: [`
    .page-header {
      margin-bottom: var(--spacing-xl);
    }
    
    .page-header h1 {
      font-size: 2rem;
      margin-bottom: var(--spacing-xs);
    }
    
    .subtitle {
      color: var(--text-secondary);
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-2xl);
    }
    
    .stat-card {
      display: flex;
      align-items: center;
      gap: var(--spacing-lg);
      padding: var(--spacing-lg);
    }
    
    .stat-icon {
      font-size: 2.5rem;
      width: 60px;
      height: 60px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .stat-value {
      display: block;
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    
    .stat-label {
      display: block;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }
    
    .section {
      margin-bottom: var(--spacing-2xl);
    }
    
    .section h2 {
      font-size: 1.25rem;
      margin-bottom: var(--spacing-md);
    }
    
    .codes-table {
      overflow-x: auto;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
    }
    
    th, td {
      padding: var(--spacing-md);
      text-align: left;
      border-bottom: 1px solid var(--border-color);
    }
    
    th {
      background: var(--bg-tertiary);
      font-weight: 600;
      color: var(--text-secondary);
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .code-cell {
      font-family: monospace;
      font-weight: 600;
      color: var(--primary-light);
    }
    
    .status-badge {
      display: inline-block;
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
      background: var(--success);
      color: white;
    }
    
    .status-badge.used {
      background: var(--text-muted);
    }
    
    .empty-state {
      padding: var(--spacing-xl);
      text-align: center;
      color: var(--text-secondary);
    }
    
    .hint {
      font-size: 0.875rem;
      margin-top: var(--spacing-sm);
      color: var(--text-muted);
    }
    
    .orders-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
    }
    
    .order-card {
      padding: var(--spacing-lg);
    }
    
    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-md);
      padding-bottom: var(--spacing-md);
      border-bottom: 1px solid var(--border-color);
    }
    
    .order-number {
      font-weight: 700;
      font-family: monospace;
    }
    
    .order-status {
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .order-status.completed {
      background: var(--success);
      color: white;
    }
    
    .order-status.pending {
      background: var(--warning);
      color: #1f2937;
    }
    
    .order-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: var(--spacing-md);
      margin-bottom: var(--spacing-md);
    }
    
    .detail .label {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-bottom: 2px;
    }
    
    .detail .value {
      font-weight: 600;
    }
    
    .detail.discount .value {
      color: var(--success);
    }
    
    .detail.total .value {
      color: var(--primary-light);
      font-size: 1.125rem;
    }
    
    .order-footer {
      display: flex;
      justify-content: space-between;
      font-size: 0.875rem;
      color: var(--text-muted);
    }
    
    .discount-used {
      font-family: monospace;
      color: var(--success);
    }
    
    .loading-state {
      text-align: center;
      padding: var(--spacing-2xl);
      color: var(--text-secondary);
    }
    
    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border-color);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto var(--spacing-md);
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    .refresh-btn {
      margin-top: var(--spacing-lg);
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  loading = true;

  constructor(public adminService: AdminService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;

    // Load both stats and orders
    this.adminService.loadStats().subscribe({
      next: () => {
        this.adminService.loadOrders().subscribe({
          next: () => this.loading = false,
          error: () => this.loading = false
        });
      },
      error: () => this.loading = false
    });
  }

  refreshData(): void {
    this.loadData();
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
