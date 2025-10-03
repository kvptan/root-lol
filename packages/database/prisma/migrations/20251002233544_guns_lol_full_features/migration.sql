/*
  Warnings:

  - Made the column `profileBoxBg` on table `profiles` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "profiles" ADD COLUMN     "customCss" TEXT,
ADD COLUMN     "customJs" TEXT,
ADD COLUMN     "steamUsername" TEXT,
ADD COLUMN     "viewCount" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "fontFamily" SET DEFAULT 'Inter',
ALTER COLUMN "prompt" SET DEFAULT '❯',
ALTER COLUMN "profileBoxBg" SET NOT NULL,
ALTER COLUMN "profileBoxBg" SET DEFAULT 'rgba(15, 15, 15, 0.85)',
ALTER COLUMN "profileBoxBlur" SET DEFAULT 20;
