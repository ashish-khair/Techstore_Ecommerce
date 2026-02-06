namespace ECommerceApi.Models;

/// <summary>
/// Represents a shopping cart for a user session.
/// </summary>
public class Cart
{
    public string CartId { get; set; } = Guid.NewGuid().ToString();
    public List<CartItem> Items { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    /// <summary>
    /// Calculates the subtotal of all items in the cart before discounts.
    /// </summary>
    public decimal Subtotal => Items.Sum(item => item.TotalPrice);
    
    /// <summary>
    /// Returns the total number of items in the cart.
    /// </summary>
    public int TotalItems => Items.Sum(item => item.Quantity);
}
