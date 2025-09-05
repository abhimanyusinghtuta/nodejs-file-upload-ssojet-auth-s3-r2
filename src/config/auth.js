const authConfig = {
  ssojet: {
    clientId: process.env.SSOJET_CLIENT_ID || 'getit from ssojet dashboard',
    clientSecret: process.env.SSOJET_CLIENT_SECRET || 'get it from ssojet dashboard',
    authorityUrl: process.env.SSOJET_AUTHORITY_URL || 'https://fierce-orbit-587.auth.ssojet.com',
    oidcUrl: process.env.SSOJET_OIDC_URL || 'https://fierce-orbit-587.auth.ssojet.com/.well-known/openid-configuration',
    authUrl: process.env.SSOJET_AUTH_URL || 'https://fierce-orbit-587.auth.ssojet.com/authorize',
    redirectUri: process.env.SSOJET_REDIRECT_URI || 'http://localhost:3000/auth/callback',
    scope: ['openid', 'profile', 'email']
  },
  
  session: {
    secret: process.env.SESSION_SECRET || 'yourmostsecretsessionsecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      httpOnly: true
    }
  },
  
  // Authentication settings
  auth: {
    enabled: process.env.AUTH_ENABLED !== 'false', // Enable auth by default
    bypassRoutes: ['/api/health', '/login', '/auth/ssojet', '/auth/callback', '/logout', '/public', '/api/auth/status'],
    protectedRoutes: ['/api/upload', '/api/providers'],
    loginRedirect: '/login',
    successRedirect: '/api/auth/success',
    logoutRedirect: '/api/auth/logout'
  }
};

module.exports = authConfig;
