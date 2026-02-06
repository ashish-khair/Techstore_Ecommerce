using System.Collections.Concurrent;
using ECommerceApi.Models;

namespace ECommerceApi.Data;

/// <summary>
/// Thread-safe in-memory data store for the e-commerce application.
/// Uses ConcurrentDictionary for thread safety in multi-threaded scenarios.
/// </summary>
public class InMemoryStore
{
    // Thread-safe collections for concurrent access
    public ConcurrentDictionary<int, Product> Products { get; } = new();
    public ConcurrentDictionary<string, Cart> Carts { get; } = new();
    public ConcurrentDictionary<int, Order> Orders { get; } = new();
    public ConcurrentDictionary<string, DiscountCode> DiscountCodes { get; } = new();
    
    // Atomic counter for tracking total orders (used for nth order discount logic)
    private int _orderCounter = 0;
    
    // Configuration for discount system
    public int NthOrderForDiscount { get; set; } = 5;  // Every 5th order gets a discount
    public decimal DiscountPercentage { get; set; } = 10m;  // 10% discount
    
    public InMemoryStore()
    {
        SeedProducts();
    }
    
    /// <summary>
    /// Seeds the store with initial product data for demonstration.
    /// </summary>
    private void SeedProducts()
    {
        var products = new List<Product>
        {
            new() { Id = 1, Name = "Wireless Headphones", Description = "High-quality Bluetooth headphones with noise cancellation", Price = 149.99m, ImageUrl = "/images/headphones.jpg", StockQuantity = 50 },
            new() { Id = 2, Name = "Smart Watch", Description = "Fitness tracker with heart rate monitor and GPS", Price = 299.99m, ImageUrl = "/images/smartwatch.jpg", StockQuantity = 30 },
            new() { Id = 3, Name = "Laptop Stand", Description = "Ergonomic aluminum laptop stand with adjustable height", Price = 79.99m, ImageUrl = "/images/laptopstand.jpg", StockQuantity = 100 },
            new() { Id = 4, Name = "Mechanical Keyboard", Description = "RGB mechanical keyboard with Cherry MX switches", Price = 129.99m, ImageUrl = "/images/keyboard.jpg", StockQuantity = 40 },
            new() { Id = 5, Name = "USB-C Hub", Description = "7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader", Price = 59.99m, ImageUrl = "/images/usbhub.jpg", StockQuantity = 75 },
            new() { Id = 6, Name = "Wireless Mouse", Description = "Ergonomic wireless mouse with adjustable DPI", Price = 49.99m, ImageUrl = "/images/mouse.jpg", StockQuantity = 60 }
        };
        
        foreach (var product in products)
        {
            Products.TryAdd(product.Id, product);
        }
    }
    
    /// <summary>
    /// Atomically increments and returns the order count.
    /// Thread-safe for concurrent order processing.
    /// </summary>
    public int IncrementOrderCount()
    {
        return Interlocked.Increment(ref _orderCounter);
    }
    
    /// <summary>
    /// Gets the current order count without incrementing.
    /// </summary>
    public int GetOrderCount() => _orderCounter;
    
    /// <summary>
    /// Checks if the given order number qualifies for a discount code.
    /// </summary>
    public bool IsNthOrder(int orderNumber)
    {
        return orderNumber > 0 && orderNumber % NthOrderForDiscount == 0;
    }
}
