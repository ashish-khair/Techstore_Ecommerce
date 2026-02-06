using ECommerceApi.Data;
using ECommerceApi.Services;

namespace ECommerceApi.Tests;

/// <summary>
/// Unit tests for DiscountService business logic.
/// </summary>
public class DiscountServiceTests
{
    private readonly InMemoryStore _store;
    private readonly DiscountService _discountService;
    
    public DiscountServiceTests()
    {
        _store = new InMemoryStore();
        _discountService = new DiscountService(_store);
    }
    
    [Fact]
    public void GenerateDiscountCode_CreatesValidCode()
    {
        // Arrange
        var orderNumber = 5;
        
        // Act
        var discountCode = _discountService.GenerateDiscountCode(orderNumber);
        
        // Assert
        Assert.NotNull(discountCode);
        Assert.False(string.IsNullOrEmpty(discountCode.Code));
        Assert.Equal(_store.DiscountPercentage, discountCode.DiscountPercentage);
        Assert.False(discountCode.IsUsed);
        Assert.Equal(orderNumber, discountCode.GeneratedForOrderNumber);
    }
    
    [Fact]
    public void ValidateDiscountCode_ReturnsCodeIfValidAndUnused()
    {
        // Arrange
        var discountCode = _discountService.GenerateDiscountCode(5);
        
        // Act
        var result = _discountService.ValidateDiscountCode(discountCode.Code);
        
        // Assert
        Assert.NotNull(result);
        Assert.Equal(discountCode.Code, result.Code);
    }
    
    [Fact]
    public void ValidateDiscountCode_ReturnsNullIfCodeNotFound()
    {
        // Act
        var result = _discountService.ValidateDiscountCode("INVALID-CODE");
        
        // Assert
        Assert.Null(result);
    }
    
    [Fact]
    public void ValidateDiscountCode_ReturnsNullIfAlreadyUsed()
    {
        // Arrange
        var discountCode = _discountService.GenerateDiscountCode(5);
        _discountService.MarkCodeAsUsed(discountCode.Code);
        
        // Act
        var result = _discountService.ValidateDiscountCode(discountCode.Code);
        
        // Assert
        Assert.Null(result);
    }
    
    [Fact]
    public void MarkCodeAsUsed_SetsIsUsedToTrue()
    {
        // Arrange
        var discountCode = _discountService.GenerateDiscountCode(5);
        
        // Act
        _discountService.MarkCodeAsUsed(discountCode.Code);
        
        // Assert
        var codes = _discountService.GetAllDiscountCodes();
        var usedCode = codes.First(c => c.Code == discountCode.Code);
        Assert.True(usedCode.IsUsed);
        Assert.NotNull(usedCode.UsedAt);
    }
    
    [Fact]
    public void CalculateDiscount_ReturnsCorrectAmount()
    {
        // Arrange
        var discountCode = _discountService.GenerateDiscountCode(5);
        var subtotal = 100m;
        
        // Act
        var discount = _discountService.CalculateDiscount(subtotal, discountCode.Code);
        
        // Assert
        Assert.Equal(10m, discount); // 10% of 100
    }
    
    [Fact]
    public void CalculateDiscount_ReturnsZeroForInvalidCode()
    {
        // Arrange
        var subtotal = 100m;
        
        // Act
        var discount = _discountService.CalculateDiscount(subtotal, "INVALID-CODE");
        
        // Assert
        Assert.Equal(0m, discount);
    }
    
    [Fact]
    public void CalculateDiscount_ReturnsZeroForNullCode()
    {
        // Arrange
        var subtotal = 100m;
        
        // Act
        var discount = _discountService.CalculateDiscount(subtotal, null);
        
        // Assert
        Assert.Equal(0m, discount);
    }
    
    [Fact]
    public void ValidateDiscountCode_IsCaseInsensitive()
    {
        // Arrange
        var discountCode = _discountService.GenerateDiscountCode(5);
        
        // Act
        var result = _discountService.ValidateDiscountCode(discountCode.Code.ToLowerInvariant());
        
        // Assert
        Assert.NotNull(result);
    }
}
