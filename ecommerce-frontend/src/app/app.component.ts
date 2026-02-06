import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from './services/cart.service';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    template: `
    <div class="app-container">
      <header class="header">
        <div class="container header-content">
          <a routerLink="/" class="logo">
            <span class="logo-icon">🛒</span>
            <span class="logo-text">TechStore</span>
          </a>
          
          <nav class="nav">
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
              Products
            </a>
            <a routerLink="/cart" routerLinkActive="active" class="cart-link">
              Cart
              @if (cartService.itemCount() > 0) {
                <span class="cart-badge">{{ cartService.itemCount() }}</span>
              }
            </a>
            <a routerLink="/admin" routerLinkActive="active">
              Admin
            </a>
          </nav>
        </div>
      </header>
      
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
      
      <footer class="footer">
        <div class="container">
          <p>&copy; 2024 TechStore. All rights reserved.</p>
        </div>
      </footer>
    </div>
  `,
    styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .header {
      background: var(--glass-bg);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--glass-border);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    
    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--spacing-md) var(--spacing-lg);
    }
    
    .logo {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);
      text-decoration: none;
    }
    
    .logo-icon {
      font-size: 1.75rem;
    }
    
    .logo-text {
      background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .nav {
      display: flex;
      align-items: center;
      gap: var(--spacing-lg);
    }
    
    .nav a {
      color: var(--text-secondary);
      font-weight: 500;
      padding: var(--spacing-sm) var(--spacing-md);
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);
    }
    
    .nav a:hover {
      color: var(--text-primary);
      background: var(--bg-tertiary);
    }
    
    .nav a.active {
      color: var(--primary-light);
      background: rgba(99, 102, 241, 0.1);
    }
    
    .cart-link {
      position: relative;
    }
    
    .cart-badge {
      position: absolute;
      top: -4px;
      right: -8px;
      background: var(--primary);
      color: white;
      font-size: 0.7rem;
      font-weight: 600;
      min-width: 18px;
      height: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--radius-full);
    }
    
    .main-content {
      flex: 1;
      padding: var(--spacing-xl) 0;
    }
    
    .footer {
      background: var(--bg-secondary);
      border-top: 1px solid var(--border-color);
      padding: var(--spacing-lg) 0;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.875rem;
    }
  `]
})
export class AppComponent {
    constructor(public cartService: CartService) { }
}
