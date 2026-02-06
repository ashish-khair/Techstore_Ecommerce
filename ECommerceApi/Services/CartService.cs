using ECommerceApi.Data;
using ECommerceApi.Models;

namespace ECommerceApi.Services;

/// <summary>
/// Service for managing shopping cart operations.
/// </summary>
public class CartService : ICartService
{
    private readonly InMemoryStore _store;
    
    public CartService(InMemoryStore store)
    {
        _store = store;
    }
    
    /// <summary>
    /// Gets an existing cart or creates a new one if it doesn't exist.
    /// </summary>
    public Cart GetOrCreateCart(string cartId)
    {
        return _store.Carts.GetOrAdd(cartId, id => new Cart { CartId = id });
    }
    
    /// <summary>
    /// Adds an item to the cart. If the item already exists, increases the quantity.
    /// </summary>
    public Cart AddItem(string cartId, int productId, int quantity)
    {
        if (quantity <= 0)
            throw new ArgumentException("Quantity must be greater than zero", nameof(quantity));
        
        if (!_store.Products.TryGetValue(productId, out var product))
            throw new KeyNotFoundException($"Product with ID {productId} not found");
        
        var cart = GetOrCreateCart(cartId);
        
        // Check if item already exists in cart
        var existingItem = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        
        if (existingItem != null)
        {
            // Increase quantity of existing item
            existingItem.Quantity += quantity;
        }
        else
        {
            // Add new item to cart
            cart.Items.Add(new CartItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                UnitPrice = product.Price,
                Quantity = quantity
            });
        }
        
        cart.UpdatedAt = DateTime.UtcNow;
        return cart;
    }
    
    /// <summary>
    /// Removes an item completely from the cart.
    /// </summary>
    public Cart RemoveItem(string cartId, int productId)
    {
        var cart = GetOrCreateCart(cartId);
        var item = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        
        if (item != null)
        {
            cart.Items.Remove(item);
            cart.UpdatedAt = DateTime.UtcNow;
        }
        
        return cart;
    }
    
    /// <summary>
    /// Updates the quantity of an item in the cart.
    /// If quantity is 0 or less, removes the item.
    /// </summary>
    public Cart UpdateItemQuantity(string cartId, int productId, int quantity)
    {
        if (quantity <= 0)
            return RemoveItem(cartId, productId);
        
        var cart = GetOrCreateCart(cartId);
        var item = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        
        if (item != null)
        {
            item.Quantity = quantity;
            cart.UpdatedAt = DateTime.UtcNow;
        }
        
        return cart;
    }
    
    /// <summary>
    /// Clears all items from the cart.
    /// </summary>
    public Cart ClearCart(string cartId)
    {
        var cart = GetOrCreateCart(cartId);
        cart.Items.Clear();
        cart.UpdatedAt = DateTime.UtcNow;
        return cart;
    }
}
