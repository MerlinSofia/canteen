const app = require('./app');
const db = require('./config/db');
const net = require('net');

// Function to check if a port is available
const checkPort = (port) => {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close();
      resolve(true); // Port is available
    });
    server.on('error', () => {
      resolve(false); // Port is not available
    });
  });
};

// Find an available port
const findAvailablePort = async (startPort = 3000) => {
  let port = startPort;
  const maxPort = startPort + 100; // Try up to 100 ports
  
  while (port <= maxPort) {
    const isAvailable = await checkPort(port);
    if (isAvailable) {
      return port;
    }
    port++;
  }
  throw new Error(`No available ports found between ${startPort} and ${maxPort}`);
};

// Initialize database and start server
const startServer = async () => {
  try {
    console.log('🔄 Starting server...');
    
    // Initialize database
    await db.initializeDatabase();
    console.log('✅ Database connected');
    
    // Find available port
    const PORT = await findAvailablePort(3000);
    console.log(`🔍 Found available port: ${PORT}`);
    
    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔗 API URL: http://localhost:${PORT}/api`);
      console.log(`👑 Admin Login: http://localhost:${PORT}/api/admin/login`);
      console.log(`📧 Email: admin@college.com`);
      console.log(`🔑 Password: admin123`);
      console.log(`💡 Update your frontend to use port ${PORT}`);
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();