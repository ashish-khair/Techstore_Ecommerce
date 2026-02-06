namespace ECommerceApi.Models;

/// <summary>
/// Represents an item in a shopping cart with quantity tracking.
/// </summary>
public class CartItem
{
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    
    /// <summary>
    /// Calculates the total price for this cart item (unit price × quantity).
    /// </summary>
    public decimal TotalPrice => UnitPrice * Quantity;
}
