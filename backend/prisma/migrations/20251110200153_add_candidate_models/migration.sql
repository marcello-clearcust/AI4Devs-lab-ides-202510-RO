-- CreateTable
CREATE TABLE "Candidate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "surname" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "cvFile" BYTEA,
    "cvFileName" TEXT,
    "cvFileType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DegreeOption" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DegreeOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Education" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "degreeId" TEXT,
    "degreeCustom" TEXT,
    "institution" TEXT NOT NULL,
    "fieldOfStudy" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),

    CONSTRAINT "Education_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PositionOption" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PositionOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkExperience" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "positionId" TEXT,
    "positionCustom" TEXT,
    "company" TEXT NOT NULL,
    "description" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),

    CONSTRAINT "WorkExperience_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_email_key" ON "Candidate"("email");

-- CreateIndex
CREATE UNIQUE INDEX "DegreeOption_name_key" ON "DegreeOption"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PositionOption_name_key" ON "PositionOption"("name");

-- AddForeignKey
ALTER TABLE "Education" ADD CONSTRAINT "Education_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Education" ADD CONSTRAINT "Education_degreeId_fkey" FOREIGN KEY ("degreeId") REFERENCES "DegreeOption"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkExperience" ADD CONSTRAINT "WorkExperience_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkExperience" ADD CONSTRAINT "WorkExperience_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "PositionOption"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Seed data for DegreeOption
INSERT INTO "DegreeOption" ("id", "name", "createdAt") VALUES
    (gen_random_uuid(), 'Licenciatura', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Ingeniería', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Maestría', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Doctorado', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Técnico', CURRENT_TIMESTAMP);

-- Seed data for PositionOption
INSERT INTO "PositionOption" ("id", "name", "createdAt") VALUES
    (gen_random_uuid(), 'Desarrollador', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Analista', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Gerente', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Consultor', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Arquitecto', CURRENT_TIMESTAMP);
