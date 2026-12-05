-- CreateEnum
CREATE TYPE "UserProfile" AS ENUM ('SENIOR', 'STUDENT', 'ENTREPRENEUR');

-- CreateEnum
CREATE TYPE "IdentityMethod" AS ENUM ('FACE', 'FINGERPRINT', 'BOTH');

-- CreateEnum
CREATE TYPE "IdentityOutcome" AS ENUM ('VERIFIED', 'CHALLENGE', 'BLOCKED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Channel" ADD VALUE 'LINK';
ALTER TYPE "Channel" ADD VALUE 'QR';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "enrolledDeviceHash" TEXT,
ADD COLUMN     "profile" "UserProfile" NOT NULL DEFAULT 'STUDENT',
ADD COLUMN     "textScale" DOUBLE PRECISION NOT NULL DEFAULT 1.0;

-- CreateTable
CREATE TABLE "LinkCheck" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "inputType" TEXT NOT NULL,
    "rawInputRedacted" TEXT NOT NULL,
    "normalizedDomain" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "level" "RiskLevel" NOT NULL,
    "signals" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LinkCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CallCheck" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "scenarioId" TEXT,
    "redactedTranscript" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "level" "RiskLevel" NOT NULL,
    "userAction" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CallCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdentityCheck" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "method" "IdentityMethod" NOT NULL,
    "outcome" "IdentityOutcome" NOT NULL,
    "deviceHash" TEXT NOT NULL,
    "trusted" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdentityCheck_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LinkCheck_userId_idx" ON "LinkCheck"("userId");

-- CreateIndex
CREATE INDEX "LinkCheck_createdAt_idx" ON "LinkCheck"("createdAt");

-- CreateIndex
CREATE INDEX "CallCheck_userId_idx" ON "CallCheck"("userId");

-- CreateIndex
CREATE INDEX "CallCheck_createdAt_idx" ON "CallCheck"("createdAt");

-- CreateIndex
CREATE INDEX "IdentityCheck_userId_idx" ON "IdentityCheck"("userId");

-- CreateIndex
CREATE INDEX "IdentityCheck_createdAt_idx" ON "IdentityCheck"("createdAt");

-- AddForeignKey
ALTER TABLE "LinkCheck" ADD CONSTRAINT "LinkCheck_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallCheck" ADD CONSTRAINT "CallCheck_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdentityCheck" ADD CONSTRAINT "IdentityCheck_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
