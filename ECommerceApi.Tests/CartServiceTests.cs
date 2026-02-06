using ECommerceApi.Data;
using ECommerceApi.Services;

namespace ECommerceApi.Tests;

/// <summary>
/// Unit tests for CartService business logic.
/// </summary>
public class CartServiceTests
{
    private readonly InMemoryStore _store;
    private readonly CartService _cartService;
    
    public CartServiceTests()
    {
        _store = new InMemoryStore();
        _cartService = new CartService(_store);
    }
    
    [Fact]
    public void GetOrCreateCart_CreatesNewCartIfNotExists()
    {
        // Arrange
        var cartId = "test-cart-1";
        
        // Act
        var cart = _cartService.GetOrCreateCart(cartId);
        
        // Assert
        Assert.NotNull(cart);
        Assert.Equal(cartId, cart.CartId);
        Assert.Empty(cart.Items);
    }
    
    [Fact]
    public void GetOrCreateCart_ReturnsSameCartOnSubsequentCalls()
    {
        // Arrange
        var cartId = "test-cart-2";
        
        // Act
        var cart1 = _cartService.GetOrCreateCart(cartId);
        var cart2 = _cartService.GetOrCreateCart(cartId);
        
        // Assert
        Assert.Same(cart1, cart2);
    }
    
    [Fact]
    public void AddItem_AddsNewItemToCart()
    {
        // Arrange
        var cartId = "test-cart-3";
        var productId = 1; // Wireless Headphones from seeded data
        
        // Act
        var cart = _cartService.AddItem(cartId, productId, 2);
        
        // Assert
        Assert.Single(cart.Items);
        Assert.Equal(productId, cart.Items[0].ProductId);
        Assert.Equal(2, cart.Items[0].Quantity);
        Assert.Equal(149.99m, cart.Items[0].UnitPrice);
    }
    
    [Fact]
    public void AddItem_IncreasesQuantityIfItemExists()
    {
        // Arrange
        var cartId = "test-cart-4";
        var productId = 1;
        
        // Act
        _cartService.AddItem(cartId, productId, 2);
        var cart = _cartService.AddItem(cartId, productId, 3);
        
        // Assert
        Assert.Single(cart.Items);
        Assert.Equal(5, cart.Items[0].Quantity);
    }
    
    [Fact]
    public void AddItem_ThrowsIfProductNotFound()
    {
        // Arrange
        var cartId = "test-cart-5";
        var invalidProductId = 999;
        
        // Act & Assert
        Assert.Throws<KeyNotFoundException>(() => 
            _cartService.AddItem(cartId, invalidProductId, 1));
    }
    
    [Fact]
    public void AddItem_ThrowsIfQuantityInvalid()
    {
        // Arrange
        var cartId = "test-cart-6";
        
        // Act & Assert
        Assert.Throws<ArgumentException>(() => 
            _cartService.AddItem(cartId, 1, 0));
    }
    
    [Fact]
    public void RemoveItem_RemovesItemFromCart()
    {
        // Arrange
        var cartId = "test-cart-7";
        _cartService.AddItem(cartId, 1, 2);
        _cartService.AddItem(cartId, 2, 1);
        
        // Act
        var cart = _cartService.RemoveItem(cartId, 1);
        
        // Assert
        Assert.Single(cart.Items);
        Assert.Equal(2, cart.Items[0].ProductId);
    }
    
    [Fact]
    public void UpdateItemQuantity_UpdatesQuantity()
    {
        // Arrange
        var cartId = "test-cart-8";
        _cartService.AddItem(cartId, 1, 2);
        
        // Act
        var cart = _cartService.UpdateItemQuantity(cartId, 1, 5);
        
        // Assert
        Assert.Equal(5, cart.Items[0].Quantity);
    }
    
    [Fact]
    public void UpdateItemQuantity_RemovesItemIfQuantityZero()
    {
        // Arrange
        var cartId = "test-cart-9";
        _cartService.AddItem(cartId, 1, 2);
        
        // Act
        var cart = _cartService.UpdateItemQuantity(cartId, 1, 0);
        
        // Assert
        Assert.Empty(cart.Items);
    }
    
    [Fact]
    public void ClearCart_RemovesAllItems()
    {
        // Arrange
        var cartId = "test-cart-10";
        _cartService.AddItem(cartId, 1, 2);
        _cartService.AddItem(cartId, 2, 1);
        
        // Act
        var cart = _cartService.ClearCart(cartId);
        
        // Assert
        Assert.Empty(cart.Items);
    }
    
    [Fact]
    public void Cart_Subtotal_CalculatesCorrectly()
    {
        // Arrange
        var cartId = "test-cart-11";
        _cartService.AddItem(cartId, 1, 2); // 149.99 * 2 = 299.98
        _cartService.AddItem(cartId, 3, 1); // 79.99 * 1 = 79.99
        
        // Act
        var cart = _cartService.GetOrCreateCart(cartId);
        
        // Assert
        Assert.Equal(379.97m, cart.Subtotal);
    }
}
