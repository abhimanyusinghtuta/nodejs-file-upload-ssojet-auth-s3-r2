const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const session = require('express-session');
const uploadRoutes = require('./routes/upload');
const authRoutes = require('./routes/auth');
const { errorHandler } = require('./utils/response');
const { passport, requireAuth, addUserToRequest } = require('./middleware/auth');
const authConfig = require('./config/auth');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Static files
app.use('/public', express.static('public'));

// Session configuration
app.use(session(authConfig.session));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Add user to all requests
app.use(addUserToRequest);

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    auth: {
      enabled: authConfig.auth.enabled,
      authenticated: req.isAuthenticated ? req.isAuthenticated() : false
    }
  });
});

// Root route - API info
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'File Uploader API',
    data: {
      version: '1.0.0',
      authentication: {
        enabled: authConfig.auth.enabled,
        authenticated: req.isAuthenticated ? req.isAuthenticated() : false,
        loginUrl: authConfig.auth.enabled ? '/login' : null
      },
      endpoints: {
        health: '/api/health',
        upload: '/api/upload',
        providers: '/api/providers',
        auth: {
          status: '/api/auth/status',
          user: '/api/auth/user',
          login: '/login',
          logout: '/logout'
        }
      },
      documentation: {
        examples: '/CURL_EXAMPLES.md',
        readme: '/README.md'
      }
    },
    timestamp: new Date().toISOString()
  });
});

// Authentication routes
app.use('/', authRoutes);

// API routes with authentication
app.use('/api', requireAuth, uploadRoutes);

// 404 handler
app.use('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    res.status(404).json({
      success: false,
      message: 'API route not found',
      path: req.originalUrl
    });
  } else {
    // For non-API routes, also return JSON (API-only project)
    res.status(404).json({
      success: false,
      message: 'Route not found',
      path: req.originalUrl,
      availableRoutes: {
        health: '/api/health',
        auth: '/api/auth/status',
        login: '/login',
        upload: '/api/upload'
      }
    });
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Application error:', err);
  
  if (req.path.startsWith('/api/')) {
    // API error response
    errorHandler(err, req, res, next);
  } else {
    // For non-API routes, also return JSON (API-only project)
    res.status(500).json({
      success: false,
      message: process.env.NODE_ENV === 'development' ? err.message : 'Internal Server Error',
      error: process.env.NODE_ENV === 'development' ? {
        stack: err.stack,
        message: err.message,
        name: err.name
      } : undefined,
      timestamp: new Date().toISOString()
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 File Uploader API server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📁 Default storage provider: ${process.env.DEFAULT_STORAGE_PROVIDER || 'cloudflare-r2'}`);
  console.log(`🔐 Authentication: ${authConfig.auth.enabled ? 'Enabled' : 'Disabled'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📊 API docs: http://localhost:${PORT}/`);
  if (authConfig.auth.enabled) {
    console.log(`🔑 Login: http://localhost:${PORT}/login`);
  }
});

module.exports = app;
