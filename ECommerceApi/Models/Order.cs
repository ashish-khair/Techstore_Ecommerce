namespace ECommerceApi.Models;

/// <summary>
/// Represents a completed order in the system.
/// </summary>
public class Order
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public List<CartItem> Items { get; set; } = new();
    public decimal Subtotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public string? DiscountCodeUsed { get; set; }
    public decimal Total { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public OrderStatus Status { get; set; } = OrderStatus.Completed;
}

/// <summary>
/// Possible statuses for an order.
/// </summary>
public enum OrderStatus
{
    Pending,
    Completed,
    Cancelled
}
