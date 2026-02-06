using ECommerceApi.Models;

namespace ECommerceApi.Services;

/// <summary>
/// Interface for cart management operations.
/// </summary>
public interface ICartService
{
    Cart GetOrCreateCart(string cartId);
    Cart AddItem(string cartId, int productId, int quantity);
    Cart RemoveItem(string cartId, int productId);
    Cart UpdateItemQuantity(string cartId, int productId, int quantity);
    Cart ClearCart(string cartId);
}
