import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schema types
import {
  loginInputSchema,
  createUserInputSchema,
  updateUserInputSchema,
  updateProfileInputSchema,
  createCategoryInputSchema,
  updateCategoryInputSchema,
  createProductInputSchema,
  updateProductInputSchema,
  createSaleInputSchema,
  reportFilterSchema
} from './schema';

// Import handlers
import { login, getCurrentUser, logout } from './handlers/auth';
import { createUser, getUsers, getUserById, updateUser, updateProfile, deleteUser } from './handlers/users';
import { createCategory, getCategories, getCategoryById, updateCategory, deleteCategory } from './handlers/categories';
import { createProduct, getProducts, getProductById, updateProduct, deleteProduct, getLowStockProducts } from './handlers/products';
import { createSale, getSales, getSaleById, getSalesByCashier } from './handlers/sales';
import { getSalesReport, getDailySalesReport, getWeeklySalesReport, getMonthlySalesReport, getTopSellingProducts } from './handlers/reports';
import { getDashboardSummary, getTodaysSales, getRecentSales, getInventorySummary } from './handlers/dashboard';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Authentication routes
  auth: router({
    login: publicProcedure
      .input(loginInputSchema)
      .mutation(({ input }) => login(input)),
    
    getCurrentUser: publicProcedure
      .input(z.string()) // token
      .query(({ input }) => getCurrentUser(input)),
    
    logout: publicProcedure
      .input(z.string()) // token
      .mutation(({ input }) => logout(input)),
  }),

  // User management routes (Admin only)
  users: router({
    create: publicProcedure
      .input(createUserInputSchema)
      .mutation(({ input }) => createUser(input)),
    
    getAll: publicProcedure
      .query(() => getUsers()),
    
    getById: publicProcedure
      .input(z.number())
      .query(({ input }) => getUserById(input)),
    
    update: publicProcedure
      .input(updateUserInputSchema)
      .mutation(({ input }) => updateUser(input)),
    
    updateProfile: publicProcedure
      .input(updateProfileInputSchema)
      .mutation(({ input }) => updateProfile(input)),
    
    delete: publicProcedure
      .input(z.number())
      .mutation(({ input }) => deleteUser(input)),
  }),

  // Category management routes (Admin only)
  categories: router({
    create: publicProcedure
      .input(createCategoryInputSchema)
      .mutation(({ input }) => createCategory(input)),
    
    getAll: publicProcedure
      .query(() => getCategories()),
    
    getById: publicProcedure
      .input(z.number())
      .query(({ input }) => getCategoryById(input)),
    
    update: publicProcedure
      .input(updateCategoryInputSchema)
      .mutation(({ input }) => updateCategory(input)),
    
    delete: publicProcedure
      .input(z.number())
      .mutation(({ input }) => deleteCategory(input)),
  }),

  // Product management routes
  products: router({
    create: publicProcedure
      .input(createProductInputSchema)
      .mutation(({ input }) => createProduct(input)),
    
    getAll: publicProcedure
      .query(() => getProducts()),
    
    getById: publicProcedure
      .input(z.number())
      .query(({ input }) => getProductById(input)),
    
    update: publicProcedure
      .input(updateProductInputSchema)
      .mutation(({ input }) => updateProduct(input)),
    
    delete: publicProcedure
      .input(z.number())
      .mutation(({ input }) => deleteProduct(input)),
    
    getLowStock: publicProcedure
      .query(() => getLowStockProducts()),
  }),

  // Sales routes (Both Admin and Cashier)
  sales: router({
    create: publicProcedure
      .input(createSaleInputSchema)
      .mutation(({ input }) => createSale(input)),
    
    getAll: publicProcedure
      .query(() => getSales()),
    
    getById: publicProcedure
      .input(z.number())
      .query(({ input }) => getSaleById(input)),
    
    getByCashier: publicProcedure
      .input(z.number()) // cashier_id
      .query(({ input }) => getSalesByCashier(input)),
  }),

  // Reports routes (Admin only)
  reports: router({
    getSalesReport: publicProcedure
      .input(reportFilterSchema)
      .query(({ input }) => getSalesReport(input)),
    
    getDailyReport: publicProcedure
      .input(z.string().optional()) // date
      .query(({ input }) => getDailySalesReport(input)),
    
    getWeeklyReport: publicProcedure
      .input(z.string().optional()) // start_date
      .query(({ input }) => getWeeklySalesReport(input)),
    
    getMonthlyReport: publicProcedure
      .input(z.object({ year: z.number().optional(), month: z.number().optional() }).optional())
      .query(({ input }) => getMonthlySalesReport(input?.year, input?.month)),
    
    getTopSellingProducts: publicProcedure
      .input(z.number().optional()) // limit
      .query(({ input }) => getTopSellingProducts(input)),
  }),

  // Dashboard routes (Admin only)
  dashboard: router({
    getSummary: publicProcedure
      .query(() => getDashboardSummary()),
    
    getTodaysSales: publicProcedure
      .query(() => getTodaysSales()),
    
    getRecentSales: publicProcedure
      .input(z.number().optional()) // limit
      .query(({ input }) => getRecentSales(input)),
    
    getInventorySummary: publicProcedure
      .query(() => getInventorySummary()),
  }),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC POS Server listening at port: ${port}`);
}

start();