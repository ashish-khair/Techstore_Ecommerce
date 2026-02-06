using ECommerceApi.Data;
using ECommerceApi.Models;

namespace ECommerceApi.Services;

/// <summary>
/// Service for processing checkout and managing orders.
/// Integrates with cart and discount services.
/// </summary>
public class CheckoutService : ICheckoutService
{
    private readonly InMemoryStore _store;
    private readonly ICartService _cartService;
    private readonly IDiscountService _discountService;
    
    public CheckoutService(InMemoryStore store, ICartService cartService, IDiscountService discountService)
    {
        _store = store;
        _cartService = cartService;
        _discountService = discountService;
    }
    
    /// <summary>
    /// Processes checkout for a cart, applying discount if valid.
    /// Generates a new discount code if this is an nth order.
    /// </summary>
    public CheckoutResponse ProcessCheckout(string cartId, string? discountCode)
    {
        // Get the cart
        if (!_store.Carts.TryGetValue(cartId, out var cart) || cart.Items.Count == 0)
        {
            return new CheckoutResponse
            {
                Success = false,
                Message = "Cart is empty or not found"
            };
        }
        
        // Validate discount code if provided
        DiscountCode? validDiscount = null;
        if (!string.IsNullOrWhiteSpace(discountCode))
        {
            validDiscount = _discountService.ValidateDiscountCode(discountCode);
            if (validDiscount == null)
            {
                return new CheckoutResponse
                {
                    Success = false,
                    Message = "Invalid or already used discount code"
                };
            }
        }
        
        // Calculate totals
        var subtotal = cart.Subtotal;
        var discountAmount = validDiscount != null 
            ? Math.Round(subtotal * (validDiscount.DiscountPercentage / 100m), 2) 
            : 0m;
        var total = subtotal - discountAmount;
        
        // Create order
        var orderNumber = _store.IncrementOrderCount();
        var order = new Order
        {
            Id = orderNumber,
            OrderNumber = $"ORD-{orderNumber:D6}",
            Items = cart.Items.Select(i => new CartItem
            {
                ProductId = i.ProductId,
                ProductName = i.ProductName,
                UnitPrice = i.UnitPrice,
                Quantity = i.Quantity
            }).ToList(),
            Subtotal = subtotal,
            DiscountAmount = discountAmount,
            DiscountCodeUsed = validDiscount?.Code,
            Total = total,
            CreatedAt = DateTime.UtcNow,
            Status = OrderStatus.Completed
        };
        
        // Save order
        _store.Orders.TryAdd(order.Id, order);
        
        // Mark discount code as used
        if (validDiscount != null)
        {
            _discountService.MarkCodeAsUsed(validDiscount.Code);
        }
        
        // Clear the cart
        _cartService.ClearCart(cartId);
        
        // Check if this order qualifies for a discount code
        string? generatedCode = null;
        if (_store.IsNthOrder(orderNumber))
        {
            var newDiscountCode = _discountService.GenerateDiscountCode(orderNumber);
            generatedCode = newDiscountCode.Code;
        }
        
        return new CheckoutResponse
        {
            Success = true,
            Message = "Order placed successfully",
            Order = order,
            GeneratedDiscountCode = generatedCode
        };
    }
    
    /// <summary>
    /// Gets an order by its ID.
    /// </summary>
    public Order? GetOrder(int orderId)
    {
        _store.Orders.TryGetValue(orderId, out var order);
        return order;
    }
    
    /// <summary>
    /// Gets all orders in the system.
    /// </summary>
    public List<Order> GetAllOrders()
    {
        return _store.Orders.Values.OrderByDescending(o => o.CreatedAt).ToList();
    }
}
