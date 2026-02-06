import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.model';

@Component({
    selector: 'app-product-list',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="container">
      <div class="page-header">
        <h1>Our Products</h1>
        <p class="subtitle">Discover premium tech products at unbeatable prices</p>
      </div>
      
      <div class="products-grid">
        @for (product of productService.products(); track product.id) {
          <div class="product-card card animate-fade-in">
            <div class="product-image">
              <div class="image-placeholder">
                {{ getProductEmoji(product.name) }}
              </div>
              @if (product.stockQuantity < 10) {
                <span class="stock-badge badge-warning">Low Stock</span>
              }
            </div>
            
            <div class="product-info">
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-description">{{ product.description }}</p>
              
              <div class="product-footer">
                <span class="product-price">\${{ product.price.toFixed(2) }}</span>
                <button 
                  class="btn btn-primary"
                  (click)="addToCart(product)"
                  [disabled]="addingToCart[product.id]">
                  @if (addingToCart[product.id]) {
                    Adding...
                  } @else {
                    Add to Cart
                  }
                </button>
              </div>
            </div>
          </div>
        } @empty {
          <div class="loading-state">
            <div class="spinner"></div>
            <p>Loading products...</p>
          </div>
        }
      </div>
      
      @if (toast) {
        <div class="toast" [class.toast-visible]="toast">
          ✓ {{ toast }}
        </div>
      }
    </div>
  `,
    styles: [`
    .page-header {
      text-align: center;
      margin-bottom: var(--spacing-2xl);
    }
    
    .page-header h1 {
      font-size: 2.5rem;
      margin-bottom: var(--spacing-sm);
      background: linear-gradient(135deg, var(--text-primary) 0%, var(--primary-light) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .subtitle {
      color: var(--text-secondary);
      font-size: 1.125rem;
    }
    
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: var(--spacing-lg);
    }
    
    .product-card {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    
    .product-image {
      position: relative;
      height: 180px;
      background: linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .image-placeholder {
      font-size: 4rem;
    }
    
    .stock-badge {
      position: absolute;
      top: var(--spacing-sm);
      right: var(--spacing-sm);
    }
    
    .product-info {
      padding: var(--spacing-lg);
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    
    .product-name {
      font-size: 1.125rem;
      margin-bottom: var(--spacing-sm);
    }
    
    .product-description {
      color: var(--text-secondary);
      font-size: 0.875rem;
      margin-bottom: var(--spacing-md);
      flex: 1;
      line-height: 1.5;
    }
    
    .product-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: var(--spacing-md);
      border-top: 1px solid var(--border-color);
    }
    
    .product-price {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--primary-light);
    }
    
    .loading-state {
      grid-column: 1 / -1;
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
    
    .toast {
      position: fixed;
      bottom: var(--spacing-lg);
      right: var(--spacing-lg);
      background: var(--success);
      color: white;
      padding: var(--spacing-md) var(--spacing-lg);
      border-radius: var(--radius-md);
      font-weight: 500;
      opacity: 0;
      transform: translateY(20px);
      transition: all var(--transition-normal);
      z-index: 1000;
    }
    
    .toast-visible {
      opacity: 1;
      transform: translateY(0);
    }
  `]
})
export class ProductListComponent {
    addingToCart: { [key: number]: boolean } = {};
    toast: string | null = null;

    constructor(
        public productService: ProductService,
        private cartService: CartService
    ) { }

    getProductEmoji(name: string): string {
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

    addToCart(product: Product): void {
        this.addingToCart[product.id] = true;

        this.cartService.addItem(product.id, 1).subscribe({
            next: () => {
                this.addingToCart[product.id] = false;
                this.showToast(`${product.name} added to cart`);
            },
            error: (err) => {
                this.addingToCart[product.id] = false;
                console.error('Failed to add to cart:', err);
            }
        });
    }

    private showToast(message: string): void {
        this.toast = message;
        setTimeout(() => {
            this.toast = null;
        }, 3000);
    }
}
