import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { config } from './config/env';
import { errorHandler, notFound } from './middlewares/errorHandler';

// Import routes
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/user/user.routes';
import departmentRoutes from './modules/department/department.routes';
import vacationRoutes from './modules/vacation/vacation.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import labRoutes from './modules/lab/lab.routes';
import loanRoutes from './modules/loan/loan.routes';
import chatbotRoutes from './modules/chatbot/chatbot.routes';

const app: Application = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: config.frontend.url,
    credentials: true,
  })
);

app.use(morgan('dev')); // Standard Apache combined log format for production

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression() as any);

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/vacations', vacationRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/labs', labRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/chatbot', chatbotRoutes);

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

export default app;
