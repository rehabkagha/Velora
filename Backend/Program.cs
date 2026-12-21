
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.Extensions.Configuration;
using Velora.Api.Data;
using Velora.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// Load User Secrets explicitly
builder.Configuration.AddUserSecrets<Program>(optional: true);

// Test Admin Settings
Console.WriteLine("Environment: " + builder.Environment.EnvironmentName);

Console.WriteLine(
    "Admin Email Loaded: " +
    !string.IsNullOrWhiteSpace(builder.Configuration["AdminSettings:Email"])
);

Console.WriteLine(
    "Admin Password Loaded: " +
    !string.IsNullOrWhiteSpace(builder.Configuration["AdminSettings:Password"])
);

// Database Connection
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

// Password Hashing
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();

// Controllers
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// JWT Authentication
var jwtSettings = builder.Configuration.GetSection("Jwt");

var secretKey = jwtSettings["Key"]
    ?? throw new InvalidOperationException("JWT Key is missing.");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme =
        JwtBearerDefaults.AuthenticationScheme;

    options.DefaultChallengeScheme =
        JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,

        // No Token Expiration
        ValidateLifetime = false,
        RequireExpirationTime = false,

        ValidateIssuerSigningKey = true,

        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],

        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(secretKey)
        )
    };
});

builder.Services.AddAuthorization();

var app = builder.Build();

// Database Migration + Initial Data
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider
        .GetRequiredService<AppDbContext>();

    await context.Database.MigrateAsync();

    // Create Admin Account
    var adminEmail =
        builder.Configuration["AdminSettings:Email"];

    var adminPassword =
        builder.Configuration["AdminSettings:Password"];

    if (string.IsNullOrWhiteSpace(adminEmail) ||
        string.IsNullOrWhiteSpace(adminPassword))
    {
        throw new InvalidOperationException(
            "Admin settings are missing. Check User Secrets configuration."
        );
    }

    adminEmail = adminEmail.Trim().ToLowerInvariant();

    // Check if Admin already exists
    var admin = await context.Users
        .FirstOrDefaultAsync(u => u.Email == adminEmail);

    if (admin == null)
    {
        admin = new User
        {
            FullName = "Velora Admin",
            Email = adminEmail,
            Role = "Admin",
            CreatedAt = DateTime.UtcNow
        };

        var hasher = new PasswordHasher<User>();

        admin.PasswordHash = hasher.HashPassword(
            admin,
            adminPassword
        );

        context.Users.Add(admin);

        await context.SaveChangesAsync();

        Console.WriteLine("Admin account created successfully.");
    }
    else
    {
        // Keep existing Admin account
        if (admin.Role != "Admin")
        {
            admin.Role = "Admin";
            await context.SaveChangesAsync();
        }

        Console.WriteLine("Admin account already exists.");
    }

    // Add Initial Products
    if (!await context.Products.AnyAsync())
    {
        var products = new List<Product>
        {
            new Product
            {
                Name = "Premium Headphones",
                Description = "High quality wireless headphones",
                Price = 120,
                StockQuantity = 20,
                ImageUrl = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
                Category = "Electronics",
                IsAvailable = true
            },
            new Product
            {
                Name = "Classic Watch",
                Description = "Elegant classic wrist watch",
                Price = 180,
                StockQuantity = 15,
                ImageUrl = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
                Category = "Accessories",
                IsAvailable = true
            },
            new Product
            {
                Name = "Modern Sneakers",
                Description = "Comfortable modern sneakers",
                Price = 95,
                StockQuantity = 25,
                ImageUrl = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
                Category = "Fashion",
                IsAvailable = true
            },
            new Product
            {
                Name = "Stylish Backpack",
                Description = "Stylish everyday backpack",
                Price = 75,
                StockQuantity = 30,
                ImageUrl = "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
                Category = "Accessories",
                IsAvailable = true
            }
        };

        context.Products.AddRange(products);
        await context.SaveChangesAsync();

        Console.WriteLine("Initial products added successfully.");
    }
}

// HTTP Pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseStaticFiles();

app.UseHttpsRedirection();

app.UseCors("AllowFrontend");

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();
