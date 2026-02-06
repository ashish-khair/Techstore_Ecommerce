using Microsoft.AspNetCore.Mvc;
using ECommerceApi.Models;
using ECommerceApi.Services;

namespace ECommerceApi.Controllers;

/// <summary>
/// API controller for shopping cart operations.
/// Uses a cart ID header to track user sessions.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;
    
    // Header name for cart identification
    private const string CartIdHeader = "X-Cart-Id";
    
    public CartController(ICartService cartService)
    {
        _cartService = cartService;
    }
    
    /// <summary>
    /// Gets the cart ID from request header or generates a new one.
    /// </summary>
    private string GetCartId()
    {
        var cartId = Request.Headers[CartIdHeader].FirstOrDefault();
        return string.IsNullOrEmpty(cartId) ? Guid.NewGuid().ToString() : cartId;
    }
    
    /// <summary>
    /// Gets the current cart contents.
    /// </summary>
    [HttpGet]
    public ActionResult<Cart> GetCart()
    {
        var cartId = GetCartId();
        var cart = _cartService.GetOrCreateCart(cartId);
        
        // Include cart ID in response header for client tracking
        Response.Headers[CartIdHeader] = cart.CartId;
        
        return Ok(cart);
    }
    
    /// <summary>
    /// Adds an item to the cart.
    /// </summary>
    [HttpPost("add")]
    public ActionResult<Cart> AddItem([FromBody] AddToCartRequest request)
    {
        try
        {
            var cartId = GetCartId();
            var cart = _cartService.AddItem(cartId, request.ProductId, request.Quantity);
            
            Response.Headers[CartIdHeader] = cart.CartId;
            
            return Ok(cart);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
    
    /// <summary>
    /// Removes an item from the cart.
    /// </summary>
    [HttpDelete("remove/{productId}")]
    public ActionResult<Cart> RemoveItem(int productId)
    {
        var cartId = GetCartId();
        var cart = _cartService.RemoveItem(cartId, productId);
        
        Response.Headers[CartIdHeader] = cart.CartId;
        
        return Ok(cart);
    }
    
    /// <summary>
    /// Updates the quantity of an item in the cart.
    /// </summary>
    [HttpPut("update")]
    public ActionResult<Cart> UpdateQuantity([FromBody] AddToCartRequest request)
    {
        var cartId = GetCartId();
        var cart = _cartService.UpdateItemQuantity(cartId, request.ProductId, request.Quantity);
        
        Response.Headers[CartIdHeader] = cart.CartId;
        
        return Ok(cart);
    }
    
    /// <summary>
    /// Clears all items from the cart.
    /// </summary>
    [HttpDelete("clear")]
    public ActionResult<Cart> ClearCart()
    {
        var cartId = GetCartId();
        var cart = _cartService.ClearCart(cartId);
        
        Response.Headers[CartIdHeader] = cart.CartId;
        
        return Ok(cart);
    }
}
