import { Request, Response, NextFunction } from 'express';
import prisma from '../index';

export interface AuditLogData {
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: any;
}

/**
 * Middleware factory to create audit logging middleware
 * Logs actions to the AuditLog table asynchronously
 */
export const createAuditLogger = (
  action: string,
  resourceType: string,
  getResourceId?: (req: Request) => string | undefined,
  getDetails?: (req: Request) => any
) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Don't block the request - log asynchronously
    setImmediate(async () => {
      try {
        const userId = req.user?.userId;
        const resourceId = getResourceId ? getResourceId(req) : undefined;
        const details = getDetails ? getDetails(req) : undefined;
        
        // Get IP address
        const ipAddress = 
          (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
          req.socket.remoteAddress ||
          'unknown';
        
        // Get user agent
        const userAgent = req.headers['user-agent'] || 'unknown';
        
        await prisma.auditLog.create({
          data: {
            userId: userId || null,
            action,
            resourceType,
            resourceId: resourceId || null,
            details: details ? JSON.parse(JSON.stringify(details)) : null,
            ipAddress,
            userAgent,
          },
        });
      } catch (error) {
        // Log error but don't fail the request
        console.error('Error creating audit log:', error);
      }
    });
    
    next();
  };
};

/**
 * Helper function to create audit log entry manually
 */
export const createAuditLog = async (
  userId: string | undefined,
  action: string,
  resourceType: string,
  resourceId: string | undefined,
  details: any,
  ipAddress?: string,
  userAgent?: string
): Promise<void> => {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action,
        resourceType,
        resourceId: resourceId || null,
        details: details ? JSON.parse(JSON.stringify(details)) : null,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
      },
    });
  } catch (error) {
    console.error('Error creating audit log:', error);
    // Don't throw - audit logging should not break the application
  }
};

