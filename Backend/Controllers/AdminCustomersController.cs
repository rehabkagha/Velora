
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Velora.Api.Data;

namespace Velora.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminCustomersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminCustomersController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/AdminCustomers
        [HttpGet]
        public async Task<IActionResult> GetCustomers(
            [FromQuery] string? search)
        {
            var customersQuery = _context.Users
                .AsNoTracking()
                .Where(u => u.Role == "Customer");

            if (!string.IsNullOrWhiteSpace(search))
            {
                customersQuery = customersQuery.Where(u =>
                    u.FullName.Contains(search) ||
                    u.Email.Contains(search));
            }

            var customers = await customersQuery
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.Role,
                    u.CreatedAt,

                    OrderCount = _context.Orders.Count(o =>
                        o.UserId == u.Id),

                    TotalSpent = _context.Orders
                        .Where(o =>
                            o.UserId == u.Id &&
                            o.Status != "Cancelled")
                        .Sum(o => (decimal?)o.TotalAmount) ?? 0
                })
                .ToListAsync();

            return Ok(customers);
        }
    }
}
