using ECommerceApi.Data;
using ECommerceApi.Services;

namespace ECommerceApi.Tests;

/// <summary>
/// Unit tests for CheckoutService business logic.
/// </summary>
public class CheckoutServiceTests
{
    private readonly InMemoryStore _store;
    private readonly CartService _cartService;
    private readonly DiscountService _discountService;
    private readonly CheckoutService _checkoutService;
    
    public CheckoutServiceTests()
    {
        _store = new InMemoryStore();
        _cartService = new CartService(_store);
        _discountService = new DiscountService(_store);
        _checkoutService = new CheckoutService(_store, _cartService, _discountService);
    }
    
    [Fact]
    public void ProcessCheckout_FailsIfCartEmpty()
    {
        // Arrange
        var cartId = "empty-cart";
        
        // Act
        var result = _checkoutService.ProcessCheckout(cartId, null);
        
        // Assert
        Assert.False(result.Success);
        Assert.Contains("empty", result.Message.ToLower());
    }
    
    [Fact]
    public void ProcessCheckout_FailsIfCartNotFound()
    {
        // Act
        var result = _checkoutService.ProcessCheckout("non-existent-cart", null);
        
        // Assert
        Assert.False(result.Success);
    }
    
    [Fact]
    public void ProcessCheckout_CreatesOrderSuccessfully()
    {
        // Arrange
        var cartId = "checkout-cart-1";
        _cartService.AddItem(cartId, 1, 2); // 149.99 * 2 = 299.98
        
        // Act
        var result = _checkoutService.ProcessCheckout(cartId, null);
        
        // Assert
        Assert.True(result.Success);
        Assert.NotNull(result.Order);
        Assert.Equal(299.98m, result.Order.Total);
        Assert.Equal(0m, result.Order.DiscountAmount);
    }
    
    [Fact]
    public void ProcessCheckout_AppliesValidDiscountCode()
    {
        // Arrange
        var cartId = "checkout-cart-2";
        _cartService.AddItem(cartId, 1, 2); // 149.99 * 2 = 299.98
        var discountCode = _discountService.GenerateDiscountCode(5);
        
        // Act
        var result = _checkoutService.ProcessCheckout(cartId, discountCode.Code);
        
        // Assert
        Assert.True(result.Success);
        Assert.Equal(30.00m, result.Order!.DiscountAmount); // 10% of 299.98, rounded to 2 decimals
        Assert.Equal(269.98m, result.Order.Total); // 299.98 - 30.00
    }
    
    [Fact]
    public void ProcessCheckout_FailsForInvalidDiscountCode()
    {
        // Arrange
        var cartId = "checkout-cart-3";
        _cartService.AddItem(cartId, 1, 1);
        
        // Act
        var result = _checkoutService.ProcessCheckout(cartId, "INVALID-CODE");
        
        // Assert
        Assert.False(result.Success);
        Assert.Contains("invalid", result.Message.ToLower());
    }
    
    [Fact]
    public void ProcessCheckout_FailsForUsedDiscountCode()
    {
        // Arrange
        var cartId1 = "checkout-cart-4a";
        var cartId2 = "checkout-cart-4b";
        _cartService.AddItem(cartId1, 1, 1);
        _cartService.AddItem(cartId2, 2, 1);
        var discountCode = _discountService.GenerateDiscountCode(5);
        
        // Use the code once
        _checkoutService.ProcessCheckout(cartId1, discountCode.Code);
        
        // Act - try to use same code again
        var result = _checkoutService.ProcessCheckout(cartId2, discountCode.Code);
        
        // Assert
        Assert.False(result.Success);
        Assert.Contains("invalid", result.Message.ToLower());
    }
    
    [Fact]
    public void ProcessCheckout_ClearsCartAfterSuccess()
    {
        // Arrange
        var cartId = "checkout-cart-5";
        _cartService.AddItem(cartId, 1, 2);
        
        // Act
        _checkoutService.ProcessCheckout(cartId, null);
        var cart = _cartService.GetOrCreateCart(cartId);
        
        // Assert
        Assert.Empty(cart.Items);
    }
    
    [Fact]
    public void ProcessCheckout_GeneratesDiscountCodeForNthOrder()
    {
        // Arrange - Create 4 orders first (nth = 5)
        for (int i = 1; i <= 4; i++)
        {
            var cartId = $"nth-cart-{i}";
            _cartService.AddItem(cartId, 1, 1);
            _checkoutService.ProcessCheckout(cartId, null);
        }
        
        // 5th order should generate a discount code
        var cart5Id = "nth-cart-5";
        _cartService.AddItem(cart5Id, 1, 1);
        
        // Act
        var result = _checkoutService.ProcessCheckout(cart5Id, null);
        
        // Assert
        Assert.True(result.Success);
        Assert.NotNull(result.GeneratedDiscountCode);
        Assert.StartsWith("DISCOUNT", result.GeneratedDiscountCode);
    }
    
    [Fact]
    public void ProcessCheckout_DoesNotGenerateDiscountForNonNthOrder()
    {
        // Arrange
        var cartId = "non-nth-cart";
        _cartService.AddItem(cartId, 1, 1);
        
        // Act
        var result = _checkoutService.ProcessCheckout(cartId, null);
        
        // Assert
        Assert.True(result.Success);
        Assert.Null(result.GeneratedDiscountCode);
    }
    
    [Fact]
    public void GetOrder_ReturnsOrderById()
    {
        // Arrange
        var cartId = "get-order-cart";
        _cartService.AddItem(cartId, 1, 1);
        var checkoutResult = _checkoutService.ProcessCheckout(cartId, null);
        
        // Act
        var order = _checkoutService.GetOrder(checkoutResult.Order!.Id);
        
        // Assert
        Assert.NotNull(order);
        Assert.Equal(checkoutResult.Order.Id, order.Id);
    }
    
    [Fact]
    public void GetAllOrders_ReturnsAllOrders()
    {
        // Arrange
        var cartId1 = "all-orders-cart-1";
        var cartId2 = "all-orders-cart-2";
        _cartService.AddItem(cartId1, 1, 1);
        _cartService.AddItem(cartId2, 2, 1);
        _checkoutService.ProcessCheckout(cartId1, null);
        _checkoutService.ProcessCheckout(cartId2, null);
        
        // Act
        var orders = _checkoutService.GetAllOrders();
        
        // Assert
        Assert.True(orders.Count >= 2);
    }
}
