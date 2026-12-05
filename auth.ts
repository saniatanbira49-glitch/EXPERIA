import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
}

/**
 * Extracts bearer token or user identification headers
 */
export function extractAuthContext(req: Request): { token?: string; userId?: string } {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  // Also check custom headers commonly used in dev or client-side SDK bridges
  const headerUserId = req.headers['x-user-id'] as string | undefined;

  return {
    token,
    userId: headerUserId,
  };
}

/**
 * Middleware: Optional user authentication context
 */
export function optionalAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const { userId } = extractAuthContext(req);
  if (userId) {
    req.userId = userId;
  }
  next();
}

/**
 * Middleware: Enforces user presence
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const { userId, token } = extractAuthContext(req);
  if (!userId && !token) {
    return res.status(401).json({
      error: 'Authentication required',
      message: 'Please provide a valid authentication token or sign in to continue.',
    });
  }
  req.userId = userId || 'authenticated-student';
  next();
}
