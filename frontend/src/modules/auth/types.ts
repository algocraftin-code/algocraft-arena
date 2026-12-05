export interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: string;
  plan: string;
  eloRating: number;
  xp: number;
  solvedCount: number;
  wins: number;
  currentStreak: number;
  bestStreak: number;
  aiCreditsUsedToday: number;
}

export interface AuthResponse {
  accessToken: string;
  expiresAt: string;
  user: UserProfile;
}
