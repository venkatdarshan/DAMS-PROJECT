using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.Interfaces;
using DigitalAssetManagement.API.Services;
using DigitalAssetManagement.API.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Database
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseMySql(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        ServerVersion.AutoDetect(builder.Configuration.GetConnectionString("DefaultConnection"))
    ));

// Services
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IAssetService, AssetService>();
builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<ITagService, TagService>();
builder.Services.AddScoped<IAssetTagService, AssetTagService>();
builder.Services.AddScoped<IFolderService, FolderService>();
builder.Services.AddScoped<IAssetVersionService, AssetVersionService>();
builder.Services.AddScoped<IAssetDownloadService, AssetDownloadService>();
builder.Services.AddScoped<IAssetShareService, AssetShareService>();
builder.Services.AddScoped<IFavoriteService, FavoriteService>();
builder.Services.AddScoped<IAiTagService, AiTagService>();
builder.Services.AddScoped<IOcrService, OcrService>();
builder.Services.AddScoped<ISemanticSearchService, SemanticSearchService>();
builder.Services.AddScoped<ICommentService, CommentService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<IActivityLogService, ActivityLogService>();
builder.Services.AddScoped<IAuditLogService, AuditLogService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IRolePermissionService, RolePermissionService>();
builder.Services.AddScoped<ISettingService, SettingService>();
builder.Services.AddScoped<IChatbotService, ChatbotService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IEmailService, EmailService>();


// Controllers
builder.Services.AddControllers();

// JWT
var jwtSettings = builder.Configuration.GetSection("Jwt");
var key = Encoding.UTF8.GetBytes(jwtSettings["Key"]!);

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(key)
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["token"];
                var path = context.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(accessToken) && 
                    (path.StartsWithSegments("/api/Assets") || path.StartsWithSegments("/api/assets")))
                {
                    context.Token = accessToken;
                }
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// Swagger
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    // Show Auth controller first
    options.TagActionsBy(api =>
    {
        var controller = api.ActionDescriptor.RouteValues["controller"];

        if (controller == "Auth")
            return new[] { "0 - Auth" };

        return new[] { controller! };
    });

    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Digital Asset Management API",
        Version = "v1"
    });

    // JWT Authentication
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT token only (do NOT include 'Bearer ' prefix)."
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact",
        policy =>
        {
            policy.WithOrigins("http://localhost:3000")
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
});


var app = builder.Build();

// Database Clear or Migrate on Startup

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<ApplicationDbContext>();
        context.Database.Migrate();

        // Seed Roles
        var adminRole = await context.Roles.FirstOrDefaultAsync(r => r.RoleName == "Admin");
        if (adminRole == null)
        {
            adminRole = new Role { RoleName = "Admin" };
            context.Roles.Add(adminRole);
        }

        var userRole = await context.Roles.FirstOrDefaultAsync(r => r.RoleName == "User");
        if (userRole == null)
        {
            userRole = new Role { RoleName = "User" };
            context.Roles.Add(userRole);
        }
        await context.SaveChangesAsync();

        // Seed Permissions
        var createCategoryPerm = await context.Permissions.FirstOrDefaultAsync(p => p.PermissionName == "Create Category");
        if (createCategoryPerm == null)
        {
            createCategoryPerm = new Permission { PermissionName = "Create Category", Description = "Allows user to create categories" };
            context.Permissions.Add(createCategoryPerm);
        }

        var createTagPerm = await context.Permissions.FirstOrDefaultAsync(p => p.PermissionName == "Create Tag");
        if (createTagPerm == null)
        {
            createTagPerm = new Permission { PermissionName = "Create Tag", Description = "Allows user to create tags" };
            context.Permissions.Add(createTagPerm);
        }
        await context.SaveChangesAsync();

        // Assign Permissions to User Role
        var hasCatPerm = await context.RolePermissions.AnyAsync(rp => rp.RoleId == userRole.RoleId && rp.PermissionId == createCategoryPerm.PermissionId);
        if (!hasCatPerm)
        {
            context.RolePermissions.Add(new RolePermission { RoleId = userRole.RoleId, PermissionId = createCategoryPerm.PermissionId });
        }

        var hasTagPerm = await context.RolePermissions.AnyAsync(rp => rp.RoleId == userRole.RoleId && rp.PermissionId == createTagPerm.PermissionId);
        if (!hasTagPerm)
        {
            context.RolePermissions.Add(new RolePermission { RoleId = userRole.RoleId, PermissionId = createTagPerm.PermissionId });
        }

        // Assign Permissions to Admin Role
        var hasAdminCatPerm = await context.RolePermissions.AnyAsync(rp => rp.RoleId == adminRole.RoleId && rp.PermissionId == createCategoryPerm.PermissionId);
        if (!hasAdminCatPerm)
        {
            context.RolePermissions.Add(new RolePermission { RoleId = adminRole.RoleId, PermissionId = createCategoryPerm.PermissionId });
        }

        var hasAdminTagPerm = await context.RolePermissions.AnyAsync(rp => rp.RoleId == adminRole.RoleId && rp.PermissionId == createTagPerm.PermissionId);
        if (!hasAdminTagPerm)
        {
            context.RolePermissions.Add(new RolePermission { RoleId = adminRole.RoleId, PermissionId = createTagPerm.PermissionId });
        }
        await context.SaveChangesAsync();

        // Seed default Admin user
        var adminUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "admin@dams.com");
        if (adminUser == null)
        {
            adminUser = new User
            {
                FullName = "Administrator",
                Username = "admin",
                Email = "admin@dams.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPassword123!"),
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };
            context.Users.Add(adminUser);
            await context.SaveChangesAsync();

            context.UserRoles.Add(new UserRole { UserId = adminUser.UserId, RoleId = adminRole.RoleId });
            await context.SaveChangesAsync();
        }
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while migrating the database.");
    }
}

// Configure pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();

    app.UseSwaggerUI(options =>
    {
        options.DocumentTitle = "Digital Asset Management API";
    });
}


app.UseHttpsRedirection();

app.UseCors("AllowReact");

app.UseStaticFiles();

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();