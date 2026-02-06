using ECommerceApi.Models;

namespace ECommerceApi.Services;

/// <summary>
/// Interface for discount code management operations.
/// </summary>
public interface IDiscountService
{
    DiscountCode? ValidateDiscountCode(string code);
    DiscountCode GenerateDiscountCode(int orderNumber);
    void MarkCodeAsUsed(string code);
    List<DiscountCode> GetAllDiscountCodes();
    decimal CalculateDiscount(decimal subtotal, string? discountCode);
}
