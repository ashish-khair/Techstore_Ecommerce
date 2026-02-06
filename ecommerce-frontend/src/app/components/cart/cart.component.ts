import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../models/cart.model';

@Component({
    selector: 'app-cart',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="container">
      <div class="page-header">
        <h1>Shopping Cart</h1>
        @if (cartService.cart()?.items?.length) {
          <p class="subtitle">{{ cartService.itemCount() }} items in your cart</p>
        }
      </div>
      
      @if (cartService.cart()?.items?.length) {
        <div class="cart-layout">
          <div class="cart-items">
            @for (item of cartService.cart()?.items; track item.productId) {
              <div class="cart-item card animate-fade-in">
                <div class="item-image">
                  {{ getItemEmoji(item.productName) }}
                </div>
                
                <div class="item-details">
                  <h3 class="item-name">{{ item.productName }}</h3>
                  <p class="item-price">\${{ item.unitPrice.toFixed(2) }} each</p>
                </div>
                
                <div class="item-quantity">
                  <button 
                    class="qty-btn"
                    (click)="updateQuantity(item, item.quantity - 1)"
                    [disabled]="item.quantity <= 1">
                    −
                  </button>
                  <span class="qty-value">{{ item.quantity }}</span>
                  <button 
                    class="qty-btn"
                    (click)="updateQuantity(item, item.quantity + 1)">
                    +
                  </button>
                </div>
                
                <div class="item-total">
                  <span class="total-label">Total</span>
                  <span class="total-value">\${{ item.totalPrice.toFixed(2) }}</span>
                </div>
                
                <button 
                  class="remove-btn"
                  (click)="removeItem(item)"
                  title="Remove item">
                  ✕
                </button>
              </div>
            }
          </div>
          
          <div class="cart-summary card">
            <h3>Order Summary</h3>
            
            <div class="summary-row">
              <span>Subtotal ({{ cartService.itemCount() }} items)</span>
              <span>\${{ cartService.subtotal().toFixed(2) }}</span>
            </div>
            
            <div class="summary-row">
              <span>Shipping</span>
              <span class="free-shipping">Free</span>
            </div>
            
            <div class="summary-divider"></div>
            
            <div class="summary-row summary-total">
              <span>Total</span>
              <span>\${{ cartService.subtotal().toFixed(2) }}</span>
            </div>
            
            <a routerLink="/checkout" class="btn btn-primary btn-lg checkout-btn">
              Proceed to Checkout
            </a>
            
            <a routerLink="/" class="continue-shopping">
              ← Continue Shopping
            </a>
          </div>
        </div>
      } @else {
        <div class="empty-cart">
          <div class="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added any items yet.</p>
          <a routerLink="/" class="btn btn-primary btn-lg">
            Start Shopping
          </a>
        </div>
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
    
    .cart-layout {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: var(--spacing-xl);
      align-items: start;
    }
    
    @media (max-width: 968px) {
      .cart-layout {
        grid-template-columns: 1fr;
      }
    }
    
    .cart-items {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
    }
    
    .cart-item {
      display: grid;
      grid-template-columns: 80px 1fr auto auto auto;
      gap: var(--spacing-lg);
      align-items: center;
      padding: var(--spacing-lg);
    }
    
    @media (max-width: 640px) {
      .cart-item {
        grid-template-columns: 60px 1fr;
        grid-template-rows: auto auto auto;
        gap: var(--spacing-md);
      }
      
      .item-quantity {
        grid-column: 2;
      }
      
      .item-total {
        grid-column: 2;
      }
      
      .remove-btn {
        position: absolute;
        top: var(--spacing-sm);
        right: var(--spacing-sm);
      }
      
      .cart-item {
        position: relative;
      }
    }
    
    .item-image {
      width: 80px;
      height: 80px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
    }
    
    .item-name {
      font-size: 1rem;
      margin-bottom: var(--spacing-xs);
    }
    
    .item-price {
      color: var(--text-secondary);
      font-size: 0.875rem;
    }
    
    .item-quantity {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
    }
    
    .qty-btn {
      width: 32px;
      height: 32px;
      border: 1px solid var(--border-color);
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: 1.25rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all var(--transition-fast);
    }
    
    .qty-btn:hover:not(:disabled) {
      background: var(--primary);
      border-color: var(--primary);
    }
    
    .qty-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    .qty-value {
      min-width: 32px;
      text-align: center;
      font-weight: 600;
    }
    
    .item-total {
      text-align: right;
    }
    
    .total-label {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-bottom: 2px;
    }
    
    .total-value {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--primary-light);
    }
    
    .remove-btn {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 1rem;
      border-radius: var(--radius-sm);
      transition: all var(--transition-fast);
    }
    
    .remove-btn:hover {
      background: var(--danger);
      color: white;
    }
    
    .cart-summary {
      padding: var(--spacing-xl);
      position: sticky;
      top: 100px;
    }
    
    .cart-summary h3 {
      margin-bottom: var(--spacing-lg);
    }
    
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: var(--spacing-md);
      color: var(--text-secondary);
    }
    
    .free-shipping {
      color: var(--success);
      font-weight: 500;
    }
    
    .summary-divider {
      height: 1px;
      background: var(--border-color);
      margin: var(--spacing-lg) 0;
    }
    
    .summary-total {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    
    .checkout-btn {
      width: 100%;
      margin-top: var(--spacing-lg);
    }
    
    .continue-shopping {
      display: block;
      text-align: center;
      margin-top: var(--spacing-md);
      color: var(--text-secondary);
      font-size: 0.875rem;
    }
    
    .continue-shopping:hover {
      color: var(--primary-light);
    }
    
    .empty-cart {
      text-align: center;
      padding: var(--spacing-2xl);
    }
    
    .empty-icon {
      font-size: 5rem;
      margin-bottom: var(--spacing-lg);
      opacity: 0.5;
    }
    
    .empty-cart h2 {
      margin-bottom: var(--spacing-sm);
    }
    
    .empty-cart p {
      color: var(--text-secondary);
      margin-bottom: var(--spacing-xl);
    }
  `]
})
export class CartComponent {
    constructor(public cartService: CartService) { }

    getItemEmoji(name: string): string {
        const emojiMap: { [key: string]: string } = {
            'Headphones': '🎧',
            'Watch': '⌚',
            'Laptop': '💻',
            'Keyboard': '⌨️',
            'USB': '🔌',
            'Mouse': '🖱️'
        };

        for (const [key, emoji] of Object.entries(emojiMap)) {
            if (name.toLowerCase().includes(key.toLowerCase())) {
                return emoji;
            }
        }
        return '📦';
    }

    updateQuantity(item: CartItem, quantity: number): void {
        if (quantity < 1) return;
        this.cartService.updateQuantity(item.productId, quantity).subscribe();
    }

    removeItem(item: CartItem): void {
        this.cartService.removeItem(item.productId).subscribe();
    }
}
