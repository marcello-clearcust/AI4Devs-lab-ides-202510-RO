import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import path from 'path';

/**
 * Runs pending Prisma migrations before the server starts.
 * Uses Prisma CLI's migrate deploy command which is safe for production
 * (only applies pending migrations, doesn't create new ones).
 * 
 * @returns Promise<boolean> - true if migrations succeeded, false otherwise
 */
export async function runMigrations(): Promise<boolean> {
  try {
    console.log('Checking for pending database migrations...');
    
    // Get the path to the prisma directory
    const prismaPath = path.join(__dirname, '../../prisma');
    
    // Use Prisma CLI to deploy migrations
    // migrate deploy is safe for production - it only applies pending migrations
    execSync('npx prisma migrate deploy', {
      cwd: path.join(__dirname, '../..'),
      stdio: 'inherit', // Show output in console
      env: {
        ...process.env,
        // Ensure DATABASE_URL is available
      },
    });
    
    console.log('✓ Database migrations completed successfully');
    return true;
  } catch (error: any) {
    console.error('✗ Database migration failed:');
    console.error(error.message || error);
    
    // Check if it's a migration-related error
    if (error.status !== undefined || error.stdout || error.stderr) {
      if (error.stdout) console.error('STDOUT:', error.stdout.toString());
      if (error.stderr) console.error('STDERR:', error.stderr.toString());
    }
    
    return false;
  }
}

