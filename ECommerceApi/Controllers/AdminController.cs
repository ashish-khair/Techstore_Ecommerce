using Microsoft.AspNetCore.Mvc;
using ECommerceApi.Data;
using ECommerceApi.Models;
using ECommerceApi.Services;

namespace ECommerceApi.Controllers;

/// <summary>
/// API controller for admin operations.
/// Provides discount code generation and store statistics.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class AdminController : ControllerBase
{
    private readonly InMemoryStore _store;
    private readonly IDiscountService _discountService;
    private readonly ICheckoutService _checkoutService;
    
    public AdminController(InMemoryStore store, IDiscountService discountService, ICheckoutService checkoutService)
    {
        _store = store;
        _discountService = discountService;
        _checkoutService = checkoutService;
    }
    
    /// <summary>
    /// Generates a discount code for a specific order if it qualifies (nth order).
    /// Admin can also force generate a discount code.
    /// </summary>
    [HttpPost("generate-discount")]
    public ActionResult<DiscountCode> GenerateDiscount([FromBody] GenerateDiscountRequest? request = null)
    {
        var orderNumber = request?.OrderNumber ?? _store.GetOrderCount();
        
        // Check if the order qualifies for a discount
        if (!_store.IsNthOrder(orderNumber) && request?.Force != true)
        {
            return BadRequest(new 
            { 
                message = $"Order {orderNumber} does not qualify for a discount. Only every {_store.NthOrderForDiscount}th order gets a discount code.",
                nextEligibleOrder = ((orderNumber / _store.NthOrderForDiscount) + 1) * _store.NthOrderForDiscount
            });
        }
        
        var discountCode = _discountService.GenerateDiscountCode(orderNumber);
        return Ok(discountCode);
    }
    
    /// <summary>
    /// Gets comprehensive store statistics for admin dashboard.
    /// </summary>
    [HttpGet("stats")]
    public ActionResult<StoreStatistics> GetStatistics()
    {
        var orders = _checkoutService.GetAllOrders();
        var discountCodes = _discountService.GetAllDiscountCodes();
        
        var stats = new StoreStatistics
        {
            TotalItemsPurchased = orders.Sum(o => o.Items.Sum(i => i.Quantity)),
            TotalRevenue = orders.Sum(o => o.Total),
            TotalOrdersCount = orders.Count,
            DiscountCodes = discountCodes.Select(dc => new DiscountCodeInfo
            {
                Code = dc.Code,
                DiscountPercentage = dc.DiscountPercentage,
                IsUsed = dc.IsUsed,
                CreatedAt = dc.CreatedAt
            }).ToList(),
            TotalDiscountsGiven = orders.Sum(o => o.DiscountAmount)
        };
        
        return Ok(stats);
    }
    
    /// <summary>
    /// Gets all orders for admin review.
    /// </summary>
    [HttpGet("orders")]
    public ActionResult<IEnumerable<Order>> GetAllOrders()
    {
        return Ok(_checkoutService.GetAllOrders());
    }
}

/// <summary>
/// DTO for admin discount generation request.
/// </summary>
public class GenerateDiscountRequest
{
    public int? OrderNumber { get; set; }
    public bool Force { get; set; } = false;
}
