using Microsoft.AspNetCore.Mvc;
using ECommerceApi.Models;
using ECommerceApi.Services;

namespace ECommerceApi.Controllers;

/// <summary>
/// API controller for checkout operations.
/// Handles order processing and discount code validation.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class CheckoutController : ControllerBase
{
    private readonly ICheckoutService _checkoutService;
    
    // Header name for cart identification
    private const string CartIdHeader = "X-Cart-Id";
    
    public CheckoutController(ICheckoutService checkoutService)
    {
        _checkoutService = checkoutService;
    }
    
    /// <summary>
    /// Processes checkout for the current cart.
    /// Validates discount code if provided and creates an order.
    /// </summary>
    [HttpPost]
    public ActionResult<CheckoutResponse> Checkout([FromBody] CheckoutRequest request)
    {
        // Use cart ID from request body or header
        var cartId = !string.IsNullOrEmpty(request.CartId) 
            ? request.CartId 
            : Request.Headers[CartIdHeader].FirstOrDefault();
        
        if (string.IsNullOrEmpty(cartId))
        {
            return BadRequest(new CheckoutResponse
            {
                Success = false,
                Message = "Cart ID is required. Provide it in the request body or X-Cart-Id header."
            });
        }
        
        var result = _checkoutService.ProcessCheckout(cartId, request.DiscountCode);
        
        if (!result.Success)
        {
            return BadRequest(result);
        }
        
        return Ok(result);
    }
    
    /// <summary>
    /// Gets an order by its ID.
    /// </summary>
    [HttpGet("order/{orderId}")]
    public ActionResult<Order> GetOrder(int orderId)
    {
        var order = _checkoutService.GetOrder(orderId);
        
        if (order == null)
        {
            return NotFound(new { message = $"Order with ID {orderId} not found" });
        }
        
        return Ok(order);
    }
}
