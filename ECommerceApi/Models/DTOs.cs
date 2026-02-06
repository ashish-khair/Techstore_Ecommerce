namespace ECommerceApi.Models;

/// <summary>
/// DTO for adding an item to the cart.
/// </summary>
public class AddToCartRequest
{
    public int ProductId { get; set; }
    public int Quantity { get; set; } = 1;
}

/// <summary>
/// DTO for checkout request with optional discount code.
/// </summary>
public class CheckoutRequest
{
    public string CartId { get; set; } = string.Empty;
    public string? DiscountCode { get; set; }
}

/// <summary>
/// DTO for checkout response with order details.
/// </summary>
public class CheckoutResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public Order? Order { get; set; }
    public string? GeneratedDiscountCode { get; set; }
}

/// <summary>
/// DTO for admin statistics.
/// </summary>
public class StoreStatistics
{
    public int TotalItemsPurchased { get; set; }
    public decimal TotalRevenue { get; set; }
    public int TotalOrdersCount { get; set; }
    public List<DiscountCodeInfo> DiscountCodes { get; set; } = new();
    public decimal TotalDiscountsGiven { get; set; }
}

/// <summary>
/// DTO for discount code information in statistics.
/// </summary>
public class DiscountCodeInfo
{
    public string Code { get; set; } = string.Empty;
    public decimal DiscountPercentage { get; set; }
    public bool IsUsed { get; set; }
    public DateTime CreatedAt { get; set; }
}
