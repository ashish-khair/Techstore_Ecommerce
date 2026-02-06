import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { CheckoutResponse } from '../../models/order.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      @if (!orderComplete) {
        <div class="checkout-layout">
          <div class="checkout-form">
            <h1>Checkout</h1>
            
            @if (cartService.cart()?.items?.length) {
              <div class="section card">
                <h3>Order Items</h3>
                <div class="order-items">
                  @for (item of cartService.cart()?.items; track item.productId) {
                    <div class="order-item">
                      <span class="item-name">{{ item.productName }} × {{ item.quantity }}</span>
                      <span class="item-price">\${{ item.totalPrice.toFixed(2) }}</span>
                    </div>
                  }
                </div>
              </div>
              
              <div class="section card">
                <h3>Discount Code</h3>
                <div class="discount-input">
                  <input 
                    type="text" 
                    [(ngModel)]="discountCode"
                    placeholder="Enter discount code"
                    [disabled]="processing">
                  <button 
                    class="btn btn-secondary"
                    (click)="validateDiscount()"
                    [disabled]="!discountCode || processing">
                    Apply
                  </button>
                </div>
                @if (discountMessage) {
                  <p class="discount-message" [class.error]="discountError">
                    {{ discountMessage }}
                  </p>
                }
              </div>
              
              <div class="section card summary-section">
                <h3>Order Summary</h3>
                <div class="summary-row">
                  <span>Subtotal</span>
                  <span>\${{ cartService.subtotal().toFixed(2) }}</span>
                </div>
                @if (appliedDiscount > 0) {
                  <div class="summary-row discount-row">
                    <span>Discount (10%)</span>
                    <span>-\${{ appliedDiscount.toFixed(2) }}</span>
                  </div>
                }
                <div class="summary-row">
                  <span>Shipping</span>
                  <span class="free">Free</span>
                </div>
                <div class="summary-divider"></div>
                <div class="summary-row total">
                  <span>Total</span>
                  <span>\${{ (cartService.subtotal() - appliedDiscount).toFixed(2) }}</span>
                </div>
              </div>
              
              <button 
                class="btn btn-success btn-lg place-order-btn"
                (click)="placeOrder()"
                [disabled]="processing">
                @if (processing) {
                  Processing...
                } @else {
                  Place Order
                }
              </button>
              
              @if (errorMessage) {
                <div class="error-message">
                  {{ errorMessage }}
                </div>
              }
            } @else {
              <div class="empty-cart-notice card">
                <p>Your cart is empty. Please add items before checkout.</p>
                <a routerLink="/" class="btn btn-primary">Continue Shopping</a>
              </div>
            }
          </div>
        </div>
      } @else {
        <div class="order-success animate-fade-in">
          <div class="success-icon">✓</div>
          <h1>Order Confirmed!</h1>
          <p class="order-number">Order {{ orderResponse?.order?.orderNumber }}</p>
          
          <div class="success-details card">
            <div class="detail-row">
              <span>Items</span>
              <span>{{ orderResponse?.order?.items?.length }} products</span>
            </div>
            <div class="detail-row">
              <span>Subtotal</span>
              <span>\${{ orderResponse?.order?.subtotal?.toFixed(2) }}</span>
            </div>
            @if ((orderResponse?.order?.discountAmount ?? 0) > 0) {
              <div class="detail-row discount">
                <span>Discount</span>
                <span>-\${{ orderResponse?.order?.discountAmount?.toFixed(2) }}</span>
              </div>
            }
            <div class="detail-row total">
              <span>Total Paid</span>
              <span>\${{ orderResponse?.order?.total?.toFixed(2) }}</span>
            </div>
          </div>
          
          @if (orderResponse?.generatedDiscountCode) {
            <div class="discount-reward card">
              <h3>🎉 Congratulations!</h3>
              <p>You've earned a discount code for your next purchase:</p>
              <div class="discount-code-display">
                {{ orderResponse?.generatedDiscountCode }}
              </div>
              <p class="discount-note">Use this code at checkout for 10% off!</p>
            </div>
          }
          
          <a routerLink="/" class="btn btn-primary btn-lg">
            Continue Shopping
          </a>
        </div>
      }
    </div>
  `,
  styles: [`
    .checkout-layout {
      max-width: 600px;
      margin: 0 auto;
    }
    
    h1 {
      margin-bottom: var(--spacing-xl);
    }
    
    .section {
      padding: var(--spacing-lg);
      margin-bottom: var(--spacing-lg);
    }
    
    .section h3 {
      font-size: 1rem;
      margin-bottom: var(--spacing-md);
      color: var(--text-secondary);
    }
    
    .order-items {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }
    
    .order-item {
      display: flex;
      justify-content: space-between;
      padding: var(--spacing-sm) 0;
      border-bottom: 1px solid var(--border-color);
    }
    
    .order-item:last-child {
      border-bottom: none;
    }
    
    .item-name {
      color: var(--text-primary);
    }
    
    .item-price {
      font-weight: 600;
    }
    
    .discount-input {
      display: flex;
      gap: var(--spacing-sm);
    }
    
    .discount-input input {
      flex: 1;
    }
    
    .discount-message {
      margin-top: var(--spacing-sm);
      font-size: 0.875rem;
      color: var(--success);
    }
    
    .discount-message.error {
      color: var(--danger);
    }
    
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: var(--spacing-sm);
      color: var(--text-secondary);
    }
    
    .discount-row {
      color: var(--success);
    }
    
    .free {
      color: var(--success);
    }
    
    .summary-divider {
      height: 1px;
      background: var(--border-color);
      margin: var(--spacing-md) 0;
    }
    
    .summary-row.total {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    
    .place-order-btn {
      width: 100%;
    }
    
    .error-message {
      margin-top: var(--spacing-md);
      padding: var(--spacing-md);
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid var(--danger);
      border-radius: var(--radius-md);
      color: var(--danger);
      text-align: center;
    }
    
    .empty-cart-notice {
      padding: var(--spacing-xl);
      text-align: center;
    }
    
    .empty-cart-notice p {
      margin-bottom: var(--spacing-lg);
      color: var(--text-secondary);
    }
    
    /* Success State */
    .order-success {
      max-width: 500px;
      margin: 0 auto;
      text-align: center;
    }
    
    .success-icon {
      width: 80px;
      height: 80px;
      background: var(--success);
      color: white;
      font-size: 2.5rem;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto var(--spacing-lg);
    }
    
    .order-success h1 {
      color: var(--success);
      margin-bottom: var(--spacing-sm);
    }
    
    .order-number {
      color: var(--text-secondary);
      margin-bottom: var(--spacing-xl);
    }
    
    .success-details {
      padding: var(--spacing-lg);
      margin-bottom: var(--spacing-lg);
      text-align: left;
    }
    
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: var(--spacing-sm) 0;
      border-bottom: 1px solid var(--border-color);
    }
    
    .detail-row:last-child {
      border-bottom: none;
    }
    
    .detail-row.discount {
      color: var(--success);
    }
    
    .detail-row.total {
      font-weight: 700;
      font-size: 1.125rem;
      color: var(--text-primary);
    }
    
    .discount-reward {
      padding: var(--spacing-lg);
      margin-bottom: var(--spacing-xl);
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(14, 165, 233, 0.1) 100%);
      border: 1px solid var(--primary);
    }
    
    .discount-reward h3 {
      margin-bottom: var(--spacing-sm);
    }
    
    .discount-code-display {
      font-size: 1.5rem;
      font-weight: 700;
      font-family: monospace;
      background: var(--bg-tertiary);
      padding: var(--spacing-md);
      border-radius: var(--radius-md);
      margin: var(--spacing-md) 0;
      letter-spacing: 2px;
      color: var(--primary-light);
    }
    
    .discount-note {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }
  `]
})
export class CheckoutComponent {
  discountCode = '';
  discountMessage = '';
  discountError = false;
  appliedDiscount = 0;
  processing = false;
  errorMessage = '';
  orderComplete = false;
  orderResponse: CheckoutResponse | null = null;

  constructor(
    public cartService: CartService,
    private router: Router
  ) { }

  validateDiscount(): void {
    // Simple validation - the actual validation happens on the backend
    if (this.discountCode.trim()) {
      // We'll validate on checkout, just show a pending message
      this.appliedDiscount = this.cartService.subtotal() * 0.1;
      this.discountMessage = 'Discount code will be validated at checkout';
      this.discountError = false;
    }
  }

  placeOrder(): void {
    this.processing = true;
    this.errorMessage = '';

    const code = this.discountCode.trim() || undefined;

    this.cartService.checkout(code).subscribe({
      next: (response) => {
        this.processing = false;
        if (response.success) {
          this.orderComplete = true;
          this.orderResponse = response;
        } else {
          this.errorMessage = response.message;
          // Reset discount if code was invalid
          if (response.message.toLowerCase().includes('discount') ||
            response.message.toLowerCase().includes('invalid')) {
            this.appliedDiscount = 0;
            this.discountMessage = '';
            this.discountCode = '';
          }
        }
      },
      error: (err) => {
        this.processing = false;
        this.errorMessage = err.error?.message || 'An error occurred during checkout';
      }
    });
  }
}
