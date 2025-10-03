export interface User {
  id: string;
  username: string;
  email?: string;
  discordId: string;
  discordTag: string;
  avatar?: string;
  banner?: string;
  bio?: string;
  title?: string;
  location?: string;
  isPremium: boolean;
  isVerified: boolean;
  isAdmin: boolean;
  createdAt: Date;
}

export interface Profile {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  prompt: string;
  welcomeMessage?: string;
  asciiArt?: string;
  showDiscordStatus: boolean;
  showSpotify: boolean;
}