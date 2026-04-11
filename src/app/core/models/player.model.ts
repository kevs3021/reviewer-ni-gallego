export interface Player {
  id: string;
  name: string;
  color: string;
  avatar: string;
  createdAt: string;
}

export interface GameAnswer {
  playerId: string;
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
  timestamp: string;
}

export type GameStatus = 'setup' | 'playing' | 'finished';

export interface LeaderboardEntry {
  playerId: string;
  name: string;
  color: string;
  avatar: string;
  points: number;
}
