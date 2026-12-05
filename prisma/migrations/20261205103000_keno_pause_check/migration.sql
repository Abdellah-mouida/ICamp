-- AlterEnum
ALTER TYPE "Decision" ADD VALUE IF NOT EXISTS 'REPORTED';

-- Rename Table GuardCheck -> PauseCheck
ALTER TABLE "GuardCheck" RENAME TO "PauseCheck";

-- Rename Primary Key and Foreign Keys
ALTER TABLE "PauseCheck" RENAME CONSTRAINT "GuardCheck_pkey" TO "PauseCheck_pkey";
ALTER TABLE "PauseCheck" RENAME CONSTRAINT "GuardCheck_userId_fkey" TO "PauseCheck_userId_fkey";
ALTER TABLE "PauseCheck" RENAME CONSTRAINT "GuardCheck_beneficiaryId_fkey" TO "PauseCheck_beneficiaryId_fkey";

-- Rename Indexes
ALTER INDEX "GuardCheck_userId_idx" RENAME TO "PauseCheck_userId_idx";
ALTER INDEX "GuardCheck_beneficiaryId_idx" RENAME TO "PauseCheck_beneficiaryId_idx";
ALTER INDEX "GuardCheck_createdAt_idx" RENAME TO "PauseCheck_createdAt_idx";

-- Add Keno PauseCheck fields
ALTER TABLE "PauseCheck"
  ADD COLUMN "level" "RiskLevel" NOT NULL DEFAULT 'SAFE',
  ADD COLUMN "score" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "signals" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "pauseSeconds" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "decisionAfterMs" INTEGER;

-- Migrate existing GuardVerdict values into unified RiskLevel
UPDATE "PauseCheck"
SET "level" = CASE
  WHEN "verdict"::text = 'BLOCK' THEN 'DANGEROUS'::"RiskLevel"
  WHEN "verdict"::text = 'WARN' THEN 'SUSPICIOUS'::"RiskLevel"
  ELSE 'SAFE'::"RiskLevel"
END;

-- Drop legacy verdict column & GuardVerdict enum
ALTER TABLE "PauseCheck" DROP COLUMN "verdict";
DROP TYPE "GuardVerdict";
