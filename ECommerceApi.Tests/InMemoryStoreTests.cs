using ECommerceApi.Data;

namespace ECommerceApi.Tests;

/// <summary>
/// Unit tests for InMemoryStore and nth order discount logic.
/// </summary>
public class InMemoryStoreTests
{
    [Fact]
    public void InMemoryStore_InitializesWithSeededProducts()
    {
        // Act
        var store = new InMemoryStore();
        
        // Assert
        Assert.NotEmpty(store.Products);
        Assert.Equal(6, store.Products.Count);
    }
    
    [Fact]
    public void IncrementOrderCount_IncrementsAtomically()
    {
        // Arrange
        var store = new InMemoryStore();
        
        // Act
        var count1 = store.IncrementOrderCount();
        var count2 = store.IncrementOrderCount();
        var count3 = store.IncrementOrderCount();
        
        // Assert
        Assert.Equal(1, count1);
        Assert.Equal(2, count2);
        Assert.Equal(3, count3);
    }
    
    [Fact]
    public void IsNthOrder_ReturnsTrueForMultiplesOfN()
    {
        // Arrange
        var store = new InMemoryStore();
        store.NthOrderForDiscount = 5;
        
        // Act & Assert
        Assert.True(store.IsNthOrder(5));
        Assert.True(store.IsNthOrder(10));
        Assert.True(store.IsNthOrder(15));
    }
    
    [Fact]
    public void IsNthOrder_ReturnsFalseForNonMultiples()
    {
        // Arrange
        var store = new InMemoryStore();
        store.NthOrderForDiscount = 5;
        
        // Act & Assert
        Assert.False(store.IsNthOrder(1));
        Assert.False(store.IsNthOrder(3));
        Assert.False(store.IsNthOrder(7));
    }
    
    [Fact]
    public void IsNthOrder_ReturnsFalseForZeroOrNegative()
    {
        // Arrange
        var store = new InMemoryStore();
        
        // Act & Assert
        Assert.False(store.IsNthOrder(0));
        Assert.False(store.IsNthOrder(-5));
    }
    
    [Fact]
    public void DefaultConfiguration_Uses5thOrderAnd10Percent()
    {
        // Act
        var store = new InMemoryStore();
        
        // Assert
        Assert.Equal(5, store.NthOrderForDiscount);
        Assert.Equal(10m, store.DiscountPercentage);
    }
}
