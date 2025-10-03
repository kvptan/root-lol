-- AlterTable
ALTER TABLE "analytics" ADD COLUMN     "avgTimeOnPage" INTEGER,
ADD COLUMN     "bounceRate" DOUBLE PRECISION,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "clicks" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "os" TEXT;

-- AlterTable
ALTER TABLE "commands" ADD COLUMN     "aliases" TEXT[],
ADD COLUMN     "category" TEXT,
ADD COLUMN     "color" TEXT,
ADD COLUMN     "requireAuth" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "profiles" ADD COLUMN     "accentColor" TEXT,
ADD COLUMN     "ageGate" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "allowAnalytics" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "autoplayMusic" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "avatarFrame" TEXT,
ADD COLUMN     "backgroundImage" TEXT,
ADD COLUMN     "backgroundVideo" TEXT,
ADD COLUMN     "badge" TEXT,
ADD COLUMN     "cursorEffect" TEXT,
ADD COLUMN     "discordId" TEXT,
ADD COLUMN     "embedMusic" TEXT,
ADD COLUMN     "favicon" TEXT,
ADD COLUMN     "githubUsername" TEXT,
ADD COLUMN     "glowEffect" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "instagramUsername" TEXT,
ADD COLUMN     "layout" TEXT NOT NULL DEFAULT 'classic',
ADD COLUMN     "maintenanceMode" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "musicVolume" INTEGER NOT NULL DEFAULT 50,
ADD COLUMN     "nameEffect" TEXT,
ADD COLUMN     "particleEffect" TEXT,
ADD COLUMN     "passwordProtect" TEXT,
ADD COLUMN     "publicStats" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "scanlineEffect" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "showGithub" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "spotifyUsername" TEXT,
ADD COLUMN     "statusEmoji" TEXT,
ADD COLUMN     "statusText" TEXT,
ADD COLUMN     "terminalStyle" TEXT NOT NULL DEFAULT 'classic',
ADD COLUMN     "twitchUsername" TEXT,
ADD COLUMN     "twitterUsername" TEXT,
ADD COLUMN     "widgetLayout" JSONB;

-- AlterTable
ALTER TABLE "socials" ADD COLUMN     "color" TEXT,
ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "widgets" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT,
    "content" TEXT,
    "url" TEXT,
    "x" INTEGER NOT NULL DEFAULT 0,
    "y" INTEGER NOT NULL DEFAULT 0,
    "width" INTEGER NOT NULL DEFAULT 300,
    "height" INTEGER NOT NULL DEFAULT 200,
    "backgroundColor" TEXT,
    "borderColor" TEXT,
    "borderRadius" INTEGER NOT NULL DEFAULT 8,
    "opacity" INTEGER NOT NULL DEFAULT 100,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "draggable" BOOLEAN NOT NULL DEFAULT true,
    "resizable" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "config" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "widgets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "widgets_userId_idx" ON "widgets"("userId");

-- AddForeignKey
ALTER TABLE "widgets" ADD CONSTRAINT "widgets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
