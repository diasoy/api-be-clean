import 'dotenv/config';
import express, { Request, Response } from 'express';
import authRoutes from './src/routes/auth.routes.js';
import serviceRoutes from './src/routes/service.routes.js';
import prisma from './src/utils/database.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// Health check route
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'API Backend - Laundry Management System',
    status: 'running',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      services: '/api/services'
    }
  });
});

// API Routesauth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Database: Connected to Supabase PostgreSQL`);
  
  // Test database connection
  try {
    await prisma.$connect();
    console.log('✅ Prisma connected successfully');
  } catch (error) {
    console.error('❌ Prisma connection failed:', error);
  }
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

export default app;