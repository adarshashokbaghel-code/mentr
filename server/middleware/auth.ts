import { Request, Response, NextFunction } from "express";
import { config } from "../config";
import { verifyAuthToken, type AuthTokenPayload } from "../services/jwt";

export interface AuthenticatedRequest extends Request {
  auth?: AuthTokenPayload;
}

function readAuthToken(req: AuthenticatedRequest): string | null {
  const header = req.headers.authorization;
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const cookieToken = req.cookies?.[config.cookieName] as string | undefined;
  return bearer || cookieToken || null;
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const token = readAuthToken(req);

  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  try {
    req.auth = verifyAuthToken(token);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired session" });
  }
}

/** Attach auth when a valid session is present. Public routes stay public. */
export function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const token = readAuthToken(req);
  if (!token) {
    next();
    return;
  }
  try {
    req.auth = verifyAuthToken(token);
  } catch {
    req.auth = undefined;
  }
  next();
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(config.cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: config.jwtMaxAgeMs,
    path: "/",
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(config.cookieName, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
}
