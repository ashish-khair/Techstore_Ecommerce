using ECommerceApi.Models;

namespace ECommerceApi.Services;

/// <summary>
/// Interface for checkout and order processing operations.
/// </summary>
public interface ICheckoutService
{
    CheckoutResponse ProcessCheckout(string cartId, string? discountCode);
    Order? GetOrder(int orderId);
    List<Order> GetAllOrders();
}
