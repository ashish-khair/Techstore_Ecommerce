using ECommerceApi.Data;
using ECommerceApi.Models;

namespace ECommerceApi.Services;

/// <summary>
/// Service for managing discount codes and discount calculations.
/// Implements the nth order discount system.
/// </summary>
public class DiscountService : IDiscountService
{
    private readonly InMemoryStore _store;
    
    public DiscountService(InMemoryStore store)
    {
        _store = store;
    }
    
    /// <summary>
    /// Validates a discount code and returns it if valid and unused.
    /// </summary>
    public DiscountCode? ValidateDiscountCode(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            return null;
        
        if (_store.DiscountCodes.TryGetValue(code.ToUpperInvariant(), out var discountCode))
        {
            // Only return the code if it hasn't been used
            return discountCode.IsUsed ? null : discountCode;
        }
        
        return null;
    }
    
    /// <summary>
    /// Generates a new discount code for the given order number.
    /// Creates a unique code based on order number and timestamp.
    /// </summary>
    public DiscountCode GenerateDiscountCode(int orderNumber)
    {
        var code = $"DISCOUNT{orderNumber}-{DateTime.UtcNow.Ticks % 10000}";
        
        var discountCode = new DiscountCode
        {
            Code = code.ToUpperInvariant(),
            DiscountPercentage = _store.DiscountPercentage,
            IsUsed = false,
            GeneratedForOrderNumber = orderNumber,
            CreatedAt = DateTime.UtcNow
        };
        
        _store.DiscountCodes.TryAdd(discountCode.Code, discountCode);
        
        return discountCode;
    }
    
    /// <summary>
    /// Marks a discount code as used so it cannot be reused.
    /// </summary>
    public void MarkCodeAsUsed(string code)
    {
        if (_store.DiscountCodes.TryGetValue(code.ToUpperInvariant(), out var discountCode))
        {
            discountCode.IsUsed = true;
            discountCode.UsedAt = DateTime.UtcNow;
        }
    }
    
    /// <summary>
    /// Gets all discount codes (used and unused) for admin reporting.
    /// </summary>
    public List<DiscountCode> GetAllDiscountCodes()
    {
        return _store.DiscountCodes.Values.ToList();
    }
    
    /// <summary>
    /// Calculates the discount amount based on subtotal and discount code.
    /// Returns 0 if no valid discount code is provided.
    /// </summary>
    public decimal CalculateDiscount(decimal subtotal, string? discountCode)
    {
        if (string.IsNullOrWhiteSpace(discountCode))
            return 0m;
        
        var validCode = ValidateDiscountCode(discountCode);
        if (validCode == null)
            return 0m;
        
        return Math.Round(subtotal * (validCode.DiscountPercentage / 100m), 2);
    }
}
