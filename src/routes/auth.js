const express = require('express');
const { passport, authConfig } = require('../middleware/auth');
const { ResponseUtil } = require('../utils/response');

const router = express.Router();

// API Login endpoint - returns SSO URL for client redirection
router.get('/login', (req, res) => {
  if (!authConfig.auth.enabled) {
    return ResponseUtil.success(res, {
      message: 'Authentication is disabled',
      authRequired: false
    });
  }

  return ResponseUtil.success(res, {
    message: 'Redirect to SSO for authentication',
    authUrl: '/auth/ssojet',
    method: 'GET',
    description: 'Direct browser to this URL to start SSO authentication'
  }, 'SSO authentication URL provided');
});

// Direct SSO initiation endpoint
router.get('/auth/ssojet', 
  passport.authenticate('oidc', {
    failureRedirect: '/api/auth/status?error=sso_failed',
    failureMessage: true,
  })
);

// SSO callback route
router.get('/auth/callback',
  (req, res, next) => {
    console.log('🔍 Callback received with query:', req.query);
    next();
  },
  passport.authenticate('oidc', {
    failureRedirect: '/api/auth/status?error=sso_failed',
    failureMessage: true,
  }),
  (req, res) => {
    console.log('✅ SSO Login successful:', req.user?.email || 'Unknown user');
    
    // For API-focused flow, return success response
    res.json({
      success: true,
      message: 'Authentication successful',
      data: {
        user: {
          id: req.user.id,
          email: req.user.email,
          name: req.user.name,
          loginTime: req.user.loginTime
        },
        redirectTo: '/api/auth/user',
        sessionId: req.sessionID // You can use session ID as a simple token
      },
      timestamp: new Date().toISOString()
    });
  }
);

// Remove dashboard route and replace with API success endpoint
router.get('/api/auth/success', (req, res) => {
  if (!req.isAuthenticated() && authConfig.auth.enabled) {
    return ResponseUtil.unauthorized(res, 'Authentication required');
  }

  return ResponseUtil.success(res, {
    user: req.user,
    message: 'Authentication successful',
    availableEndpoints: {
      upload: '/api/upload',
      providers: '/api/providers',
      userInfo: '/api/auth/user',
      logout: '/logout'
    }
  }, 'User authenticated successfully');
});

// Logout route
router.get('/logout', (req, res) => {
  const wasAuthenticated = req.isAuthenticated();
  
  req.logout((err) => {
    if (err) {
      console.error('Logout error:', err);
      return ResponseUtil.serverError(res, 'Logout failed');
    }
    
    console.log('👋 User logged out');
    
    // For API response
    return ResponseUtil.success(res, {
      message: 'Logged out successfully',
      wasAuthenticated,
      loginUrl: '/login'
    }, 'Logout successful');
  });
});

// User info API endpoint
router.get('/api/auth/user', (req, res) => {
  if (!req.isAuthenticated() && authConfig.auth.enabled) {
    return ResponseUtil.unauthorized(res, 'Authentication required');
  }

  const userInfo = req.user ? {
    id: req.user.id,
    email: req.user.email,
    name: req.user.name,
    loginTime: req.user.loginTime,
    authenticated: true
  } : {
    authenticated: false
  };

  return ResponseUtil.success(res, userInfo, 'User information retrieved');
});

// Auth status API endpoint
router.get('/api/auth/status', (req, res) => {
  const status = {
    authEnabled: authConfig.auth.enabled,
    authenticated: req.isAuthenticated(),
    loginUrl: '/login',
    logoutUrl: '/logout'
  };

  if (req.isAuthenticated()) {
    status.user = {
      email: req.user.email,
      name: req.user.name
    };
  }

  return ResponseUtil.success(res, status, 'Authentication status');
});

module.exports = router;
