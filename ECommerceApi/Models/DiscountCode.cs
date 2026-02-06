namespace ECommerceApi.Models;

/// <summary>
/// Represents a discount code that can be applied during checkout.
/// </summary>
public class DiscountCode
{
    public string Code { get; set; } = string.Empty;
    public decimal DiscountPercentage { get; set; }
    public bool IsUsed { get; set; }
    public int GeneratedForOrderNumber { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UsedAt { get; set; }
}
