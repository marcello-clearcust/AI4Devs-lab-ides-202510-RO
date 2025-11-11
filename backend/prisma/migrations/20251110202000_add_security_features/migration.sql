-- Add new fields to User table
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "role" TEXT NOT NULL DEFAULT 'RECRUITER';
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "lastLogin" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Create AuditLog table
CREATE TABLE IF NOT EXISTS "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT,
    "details" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- Add fields to Candidate table (createdBy will be nullable first, then updated)
ALTER TABLE "Candidate" ADD COLUMN IF NOT EXISTS "cvFileIv" BYTEA;
ALTER TABLE "Candidate" ADD COLUMN IF NOT EXISTS "cvFileAuthTag" BYTEA;
ALTER TABLE "Candidate" ADD COLUMN IF NOT EXISTS "createdBy" TEXT;

-- Create test user: SuperRecruiter
INSERT INTO "User" ("id", "email", "name", "surname", "passwordHash", "role", "isActive", "createdAt", "updatedAt")
VALUES (
    gen_random_uuid(),
    'marcello@clearcust.com',
    'SuperRecruiter',
    'Lidr',
    '$2b$10$NnL3SCGo.mIC9rpbCIA4t.bIdS2SZUnxAy5.r2mljt/1tRcGTtolq',
    'RECRUITER',
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
)
ON CONFLICT ("email") DO NOTHING;

-- Update existing candidates: set createdBy to test user if exists, otherwise leave NULL
DO $$
DECLARE
    test_user_id TEXT;
BEGIN
    SELECT id INTO test_user_id FROM "User" WHERE "email" = 'marcello@clearcust.com' LIMIT 1;
    IF test_user_id IS NOT NULL THEN
        UPDATE "Candidate" SET "createdBy" = test_user_id WHERE "createdBy" IS NULL;
    END IF;
END $$;

-- Now make createdBy NOT NULL if we have users, otherwise keep it nullable for now
DO $$
DECLARE
    user_count INTEGER;
    candidate_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO user_count FROM "User";
    SELECT COUNT(*) INTO candidate_count FROM "Candidate";
    
    -- Only make NOT NULL if we have users and all candidates have createdBy set
    IF user_count > 0 THEN
        -- Check if all candidates have createdBy
        IF NOT EXISTS (SELECT 1 FROM "Candidate" WHERE "createdBy" IS NULL) THEN
            ALTER TABLE "Candidate" ALTER COLUMN "createdBy" SET NOT NULL;
        END IF;
    END IF;
END $$;

-- Add foreign key constraints
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'Candidate_createdBy_fkey'
    ) THEN
        ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_createdBy_fkey" 
        FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'AuditLog_userId_fkey'
    ) THEN
        ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" 
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

