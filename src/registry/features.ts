export interface FeatureOption {
  id: string;
  name: string;
  description: string;
}

export const availableFeatures: FeatureOption[] = [
  { id: 'otp', name: 'OTP (One Time Password)', description: 'Add OTP-based authentication via email or SMS' },
  { id: 'roles', name: 'Role Based Access Control', description: 'Add roles (admin, user, etc.) and role-based middleware' },
  { id: 'forgot-password', name: 'Forgot/Reset Password', description: 'Add endpoints for password recovery' },
  { id: 'email-verification', name: 'Email Verification', description: 'Require users to verify email before login' },
  { id: 'swagger', name: 'Swagger Documentation', description: 'Generate OpenAPI/Swagger docs for the API' },
  { id: 'oauth-google', name: 'Google Login', description: 'Add Google OAuth login endpoint' },
  { id: 'oauth-github', name: 'GitHub Login', description: 'Add GitHub OAuth login endpoint' },
  { id: 'rate-limit', name: 'Rate Limiting', description: 'Add rate limiting middleware to endpoints' }
];
