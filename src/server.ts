import app from './app';
import { config } from './config/env';
import { connectDB } from './config/db';
import { initSuperAdmin } from './scripts/initSuperAdmin';

const startServer = async (): Promise<void> => {
  try {
    // Connect to database
    await connectDB();

    // Initialize Super Admin on first run
    await initSuperAdmin();

    // Start server
    app.listen(config.port, () => {
      console.log(`
╔══════════════════════════════════════════════╗
║  🎓 Polytechnic EMS Backend Server          ║
║  🚀 Server running on port ${config.port}           ║
║  🌍 Environment: ${config.env}              ║
║  📡 Database: Connected                      ║
╚══════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
