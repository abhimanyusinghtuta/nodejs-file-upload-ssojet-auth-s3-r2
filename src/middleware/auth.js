const passport = require('passport');
const OpenIDConnectStrategy = require('passport-openidconnect').Strategy;
const authConfig = require('../config/auth');

// Configure Passport OIDC Strategy
passport.use(
  'oidc',
  new OpenIDConnectStrategy(
    {
      issuer: authConfig.ssojet.authorityUrl,
      clientID: authConfig.ssojet.clientId,
      clientSecret: authConfig.ssojet.clientSecret,
      authorizationURL: `${authConfig.ssojet.authorityUrl}/authorize`,
      tokenURL: `${authConfig.ssojet.authorityUrl}/oauth2/token`,
      userInfoURL: `${authConfig.ssojet.authorityUrl}/userinfo`,
      callbackURL: authConfig.ssojet.redirectUri,
      scope: authConfig.ssojet.scope.join(' '),
      skipUserProfile: false,
      clientAuthMethod: 'client_secret_post',
    },
    (tokenSet, userinfo, done) => {
      console.log('🔍 OAuth Callback Debug:');
      console.log('- TokenSet:', tokenSet);
      console.log('- UserInfo:', userinfo);
      console.log('- Access Token:', tokenSet?.access_token ? 'Present' : 'Missing');
      
      // Store user information in session
      const user = {
        id: userinfo.sub || userinfo.id,
        email: userinfo.email || (userinfo.emails && userinfo.emails[0] ? userinfo.emails[0].value : 'N/A'),
        name: userinfo.name || userinfo.given_name || userinfo.displayName || 'User',
        accessToken: tokenSet?.access_token,
        refreshToken: tokenSet?.refresh_token,
        userinfo: userinfo,
        loginTime: new Date().toISOString()
      };
      
      console.log('✅ SSO Login successful for user:', user.email);
      return done(null, user);
    }
  )
);

// Serialize user for the session
passport.serializeUser((user, done) => {
  done(null, user);
});

// Deserialize user from the session
passport.deserializeUser((user, done) => {
  done(null, user);
});

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  // Skip authentication if disabled
  if (!authConfig.auth.enabled) {
    return next();
  }

  // Check if route should bypass authentication
  const bypassRoute = authConfig.auth.bypassRoutes.some(route => 
    req.path.startsWith(route)
  );
  
  if (bypassRoute) {
    return next();
  }

  // Check if user is authenticated
  if (req.isAuthenticated()) {
    return next();
  }

  // For API routes, return JSON error
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
      loginUrl: `${req.protocol}://${req.get('host')}/login`,
      timestamp: new Date().toISOString()
    });
  }

  // For web routes, redirect to login
  res.redirect('/login');
};

// Middleware to check if route is protected
const requireAuth = (req, res, next) => {
  if (!authConfig.auth.enabled) {
    return next();
  }

  const protectedRoute = authConfig.auth.protectedRoutes.some(route => 
    req.originalUrl.startsWith(route) || req.path.startsWith(route)
  );

  if (protectedRoute) {
    return isAuthenticated(req, res, next);
  }

  next();
};

// Middleware to add user info to all requests
const addUserToRequest = (req, res, next) => {
  if (req.isAuthenticated()) {
    res.locals.user = req.user;
  } else {
    res.locals.user = null;
  }
  next();
};

module.exports = {
  passport,
  isAuthenticated,
  requireAuth,
  addUserToRequest,
  authConfig
};
