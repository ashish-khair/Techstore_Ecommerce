using Microsoft.AspNetCore.Mvc;
using ECommerceApi.Data;
using ECommerceApi.Models;

namespace ECommerceApi.Controllers;

/// <summary>
/// API controller for product browsing operations.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly InMemoryStore _store;
    
    public ProductsController(InMemoryStore store)
    {
        _store = store;
    }
    
    /// <summary>
    /// Gets all available products.
    /// </summary>
    [HttpGet]
    public ActionResult<IEnumerable<Product>> GetProducts()
    {
        return Ok(_store.Products.Values.ToList());
    }
    
    /// <summary>
    /// Gets a specific product by ID.
    /// </summary>
    [HttpGet("{id}")]
    public ActionResult<Product> GetProduct(int id)
    {
        if (_store.Products.TryGetValue(id, out var product))
        {
            return Ok(product);
        }
        
        return NotFound(new { message = $"Product with ID {id} not found" });
    }
}
