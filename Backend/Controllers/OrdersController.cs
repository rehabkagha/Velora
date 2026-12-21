
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Velora.Api.Data;
using Velora.Api.Models;

namespace Velora.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrdersController(AppDbContext context)
        {
            _context = context;
        }

        // Create Order
        [HttpPost]
        public async Task<IActionResult> CreateOrder(CreateOrderRequest request)
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
            {
                return Unauthorized();
            }

            if (request.Items == null || !request.Items.Any())
            {
                return BadRequest(new
                {
                    message = "Your cart is empty."
                });
            }

            if (string.IsNullOrWhiteSpace(request.ShippingAddress) ||
                string.IsNullOrWhiteSpace(request.PhoneNumber))
            {
                return BadRequest(new
                {
                    message = "Shipping address and phone number are required."
                });
            }

            if (request.Items.Any(i => i.Quantity <= 0 || i.ProductId <= 0))
            {
                return BadRequest(new
                {
                    message = "Invalid product or quantity."
                });
            }

            if (request.Items.GroupBy(i => i.ProductId).Any(g => g.Count() > 1))
            {
                return BadRequest(new
                {
                    message = "Duplicate products are not allowed."
                });
            }

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                var order = new Order
                {
                    UserId = userId,
                    ShippingAddress = request.ShippingAddress.Trim(),
                    PhoneNumber = request.PhoneNumber.Trim(),
                    Status = "Pending",
                    OrderDate = DateTime.UtcNow
                };

                decimal totalAmount = 0;

                foreach (var item in request.Items)
                {
                    var product = await _context.Products
                        .FirstOrDefaultAsync(p => p.Id == item.ProductId);

                    if (product == null)
                    {
                        return NotFound(new
                        {
                            message = $"Product {item.ProductId} not found."
                        });
                    }

                    if (!product.IsAvailable ||
                        product.StockQuantity < item.Quantity)
                    {
                        return BadRequest(new
                        {
                            message = $"Insufficient stock for {product.Name}."
                        });
                    }

                    var orderItem = new OrderItem
                    {
                        ProductId = product.Id,
                        ProductName = product.Name,
                        UnitPrice = product.Price,
                        Quantity = item.Quantity
                    };

                    order.Items.Add(orderItem);

                    totalAmount += product.Price * item.Quantity;

                    product.StockQuantity -= item.Quantity;

                    if (product.StockQuantity == 0)
                    {
                        product.IsAvailable = false;
                    }
                }

                order.TotalAmount = totalAmount;

                _context.Orders.Add(order);

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "Order created successfully.",
                    orderId = order.Id,
                    totalAmount = order.TotalAmount,
                    status = order.Status
                });
            }
            catch
            {
                await transaction.RollbackAsync();

                return StatusCode(500, new
                {
                    message = "Something went wrong while creating the order."
                });
            }
        }

        // Get Customer Orders
        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
            {
                return Unauthorized();
            }

            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.Items)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new
                {
                    o.Id,
                    o.TotalAmount,
                    o.Status,
                    o.ShippingAddress,
                    o.PhoneNumber,
                    o.OrderDate,

                    Items = o.Items.Select(i => new
                    {
                        i.ProductId,
                        i.ProductName,
                        i.UnitPrice,
                        i.Quantity
                    })
                })
                .ToListAsync();

            return Ok(orders);
        }

        // Get All Orders - Admin Only
        [HttpGet("admin")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllOrders()
        {
            var orders = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.Items)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new
                {
                    o.Id,
                    o.UserId,
                    CustomerName = o.User!.FullName,
                    CustomerEmail = o.User.Email,
                    o.TotalAmount,
                    o.Status,
                    o.ShippingAddress,
                    o.PhoneNumber,
                    o.OrderDate,

                    Items = o.Items.Select(i => new
                    {
                        i.ProductId,
                        i.ProductName,
                        i.UnitPrice,
                        i.Quantity
                    })
                })
                .ToListAsync();

            return Ok(orders);
        }

        // Update Order Status - Admin Only
        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOrderStatus(
            int id,
            UpdateOrderStatusRequest request)
        {
            var order = await _context.Orders.FindAsync(id);

            if (order == null)
            {
                return NotFound(new
                {
                    message = "Order not found."
                });
            }

            var allowedStatuses = new[]
            {
                "Pending",
                "Processing",
                "Shipped",
                "Delivered",
                "Cancelled"
            };

            if (string.IsNullOrWhiteSpace(request.Status) ||
                !allowedStatuses.Contains(
                    request.Status.Trim(),
                    StringComparer.OrdinalIgnoreCase))
            {
                return BadRequest(new
                {
                    message = "Invalid order status."
                });
            }

            order.Status = allowedStatuses.First(
                s => s.Equals(
                    request.Status.Trim(),
                    StringComparison.OrdinalIgnoreCase));

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Order status updated successfully.",
                orderId = order.Id,
                status = order.Status
            });
        }
    }

    // Create Order Request
    public class CreateOrderRequest
    {
        public string ShippingAddress { get; set; } = string.Empty;

        public string PhoneNumber { get; set; } = string.Empty;

        public List<CreateOrderItemRequest> Items { get; set; } = new();
    }

    // Order Item Request
    public class CreateOrderItemRequest
    {
        public int ProductId { get; set; }

        public int Quantity { get; set; }
    }

    // Update Order Status Request
    public class UpdateOrderStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }
}
