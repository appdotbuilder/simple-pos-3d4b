import { z } from 'zod';

// User role enum
export const userRoleSchema = z.enum(['administrator', 'cashier']);
export type UserRole = z.infer<typeof userRoleSchema>;

// User schema
export const userSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
  password_hash: z.string(),
  role: userRoleSchema,
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// Input schema for creating users
export const createUserInputSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: userRoleSchema
});

export type CreateUserInput = z.infer<typeof createUserInputSchema>;

// Input schema for updating users
export const updateUserInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  role: userRoleSchema.optional()
});

export type UpdateUserInput = z.infer<typeof updateUserInputSchema>;

// Input schema for user profile updates (cashiers updating themselves)
export const updateProfileInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).optional(),
  password: z.string().min(8).optional()
});

export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>;

// Product category schema
export const categorySchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Category = z.infer<typeof categorySchema>;

// Input schema for creating categories
export const createCategoryInputSchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  description: z.string().nullable()
});

export type CreateCategoryInput = z.infer<typeof createCategoryInputSchema>;

// Input schema for updating categories
export const updateCategoryInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional()
});

export type UpdateCategoryInput = z.infer<typeof updateCategoryInputSchema>;

// Product schema
export const productSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  category_id: z.number().nullable(),
  buying_price: z.number(),
  selling_price: z.number(),
  stock_quantity: z.number().int(),
  low_stock_threshold: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Product = z.infer<typeof productSchema>;

// Input schema for creating products
export const createProductInputSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().nullable(),
  category_id: z.number().nullable(),
  buying_price: z.number().positive('Buying price must be positive'),
  selling_price: z.number().positive('Selling price must be positive'),
  stock_quantity: z.number().int().nonnegative('Stock quantity must be non-negative'),
  low_stock_threshold: z.number().int().nonnegative('Low stock threshold must be non-negative')
});

export type CreateProductInput = z.infer<typeof createProductInputSchema>;

// Input schema for updating products
export const updateProductInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  category_id: z.number().nullable().optional(),
  buying_price: z.number().positive().optional(),
  selling_price: z.number().positive().optional(),
  stock_quantity: z.number().int().nonnegative().optional(),
  low_stock_threshold: z.number().int().nonnegative().optional()
});

export type UpdateProductInput = z.infer<typeof updateProductInputSchema>;

// Sale item schema (individual items in a sale)
export const saleItemSchema = z.object({
  id: z.number(),
  sale_id: z.number(),
  product_id: z.number(),
  quantity: z.number().int(),
  unit_price: z.number(),
  total_price: z.number()
});

export type SaleItem = z.infer<typeof saleItemSchema>;

// Sale schema
export const saleSchema = z.object({
  id: z.number(),
  cashier_id: z.number(),
  total_amount: z.number(),
  total_profit: z.number(),
  created_at: z.coerce.date()
});

export type Sale = z.infer<typeof saleSchema>;

// Input schema for sale items when creating a sale
export const createSaleItemInputSchema = z.object({
  product_id: z.number(),
  quantity: z.number().int().positive('Quantity must be positive')
});

export type CreateSaleItemInput = z.infer<typeof createSaleItemInputSchema>;

// Input schema for creating sales
export const createSaleInputSchema = z.object({
  cashier_id: z.number(),
  items: z.array(createSaleItemInputSchema).min(1, 'At least one item is required')
});

export type CreateSaleInput = z.infer<typeof createSaleInputSchema>;

// Authentication schemas
export const loginInputSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required')
});

export type LoginInput = z.infer<typeof loginInputSchema>;

export const authResponseSchema = z.object({
  user: userSchema,
  token: z.string()
});

export type AuthResponse = z.infer<typeof authResponseSchema>;

// Report filter schema
export const reportFilterSchema = z.object({
  period: z.enum(['daily', 'weekly', 'monthly']),
  start_date: z.string().optional(),
  end_date: z.string().optional()
});

export type ReportFilter = z.infer<typeof reportFilterSchema>;

// Sales report item schema
export const salesReportItemSchema = z.object({
  product_id: z.number(),
  product_name: z.string(),
  quantity_sold: z.number().int(),
  selling_price: z.number(),
  buying_price: z.number(),
  total_revenue: z.number(),
  total_profit: z.number()
});

export type SalesReportItem = z.infer<typeof salesReportItemSchema>;

// Sales report schema
export const salesReportSchema = z.object({
  period: z.string(),
  start_date: z.string(),
  end_date: z.string(),
  total_revenue: z.number(),
  total_profit: z.number(),
  items: z.array(salesReportItemSchema)
});

export type SalesReport = z.infer<typeof salesReportSchema>;

// Dashboard summary schema
export const dashboardSummarySchema = z.object({
  total_products: z.number().int(),
  low_stock_products: z.number().int(),
  total_sales_today: z.number(),
  total_profit_today: z.number(),
  top_selling_products: z.array(z.object({
    product_id: z.number(),
    product_name: z.string(),
    quantity_sold: z.number().int(),
    total_revenue: z.number()
  })),
  recent_sales: z.array(z.object({
    sale_id: z.number(),
    cashier_name: z.string(),
    total_amount: z.number(),
    created_at: z.coerce.date()
  })),
  low_stock_alerts: z.array(z.object({
    product_id: z.number(),
    product_name: z.string(),
    current_stock: z.number().int(),
    threshold: z.number().int()
  }))
});

export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;

// Product with category information
export const productWithCategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  category_id: z.number().nullable(),
  category_name: z.string().nullable(),
  buying_price: z.number(),
  selling_price: z.number(),
  stock_quantity: z.number().int(),
  low_stock_threshold: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type ProductWithCategory = z.infer<typeof productWithCategorySchema>;

// Sale with items schema
export const saleWithItemsSchema = z.object({
  id: z.number(),
  cashier_id: z.number(),
  cashier_name: z.string(),
  total_amount: z.number(),
  total_profit: z.number(),
  created_at: z.coerce.date(),
  items: z.array(z.object({
    id: z.number(),
    product_id: z.number(),
    product_name: z.string(),
    quantity: z.number().int(),
    unit_price: z.number(),
    total_price: z.number()
  }))
});

export type SaleWithItems = z.infer<typeof saleWithItemsSchema>;