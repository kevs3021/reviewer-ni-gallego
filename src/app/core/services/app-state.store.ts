import { Injectable, computed, signal } from '@angular/core';
import { Quiz, QuizQuestion, QuizSummary } from '../models/quiz.model';
import { GameAnswer, GameStatus, LeaderboardEntry, Player } from '../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class AppStateStore {
  private _currentQuiz = signal<Quiz | null>(null);
  readonly currentQuiz = this._currentQuiz.asReadonly();

  private _quizList = signal<QuizSummary[]>([]);
  readonly quizList = this._quizList.asReadonly();

  private _isGenerating = signal(false);
  readonly isGenerating = this._isGenerating.asReadonly();

  private _players = signal<Player[]>([]);
  readonly players = this._players.asReadonly();

  private _currentTurnIndex = signal(0);
  readonly currentTurnIndex = this._currentTurnIndex.asReadonly();

  private _answers = signal<GameAnswer[]>([]);
  readonly answers = this._answers.asReadonly();

  private _gameStatus = signal<GameStatus>('setup');
  readonly gameStatus = this._gameStatus.asReadonly();

  private _currentQuestionIndex = signal(0);
  readonly currentQuestionIndex = this._currentQuestionIndex.asReadonly();

  readonly leaderboard = computed(() => {
    const players = this._players();
    if (!players.length) return [];

    const scoreMap = new Map(players.map(player => [player.id, 0]));
    this._answers().forEach(answer => {
      scoreMap.set(answer.playerId, (scoreMap.get(answer.playerId) || 0) + (answer.pointsEarned || 0));
    });

    return players
      .map(player => ({
        playerId: player.id,
        name: player.name,
        color: player.color,
        avatar: player.avatar,
        points: scoreMap.get(player.id) || 0
      }))
      .sort((a, b) => b.points - a.points);
  });

  readonly currentPlayer = computed(() => this._players()[this._currentTurnIndex()] || null);

  readonly currentQuestion = computed(() => this._currentQuiz()?.questions[this._currentQuestionIndex()] || null);

  readonly gameProgress = computed(() => {
    const totalQuestions = this._currentQuiz()?.questions.length || 0;
    const totalAnswers = this._players().length * totalQuestions;
    const answered = this._answers().length;

    return {
      answered,
      total: totalAnswers,
      percentage: totalAnswers > 0 ? Math.round((answered / totalAnswers) * 100) : 0
    };
  });

  readonly winner = computed(() => this.leaderboard()[0] || null);

  setGameStatus(status: GameStatus) {
    this._gameStatus.set(status);
  }

  setCurrentTurnIndex(index: number) {
    this._currentTurnIndex.set(index);
  }

  setCurrentQuestionIndex(index: number) {
    this._currentQuestionIndex.set(index);
  }

  getQuestions(): QuizQuestion[] {
    return this._currentQuiz()?.questions || [];
  }

  setQuiz(quiz: Quiz) {
    this._currentQuiz.set(quiz);
  }

  setQuizList(quizzes: QuizSummary[]) {
    this._quizList.set(quizzes);
  }

  removeFromQuizList(id: string) {
    this._quizList.update(list => list.filter(quiz => quiz.id !== id));
  }

  addPlayer(name: string) {
    const colors = ['#EC4899', '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#84CC16'];
    const avatars = ['👤', '🎓', '📚', '🏀', '🎵', '🎨', '🚀', '⭐'];
    const currentPlayers = this._players();

    this._players.set([
      ...currentPlayers,
      {
        id: `player-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        name,
        color: colors[currentPlayers.length % colors.length],
        avatar: avatars[currentPlayers.length % avatars.length],
        createdAt: new Date().toISOString()
      }
    ]);
  }

  startGame() {
    if (this._players().length < 2) return;
    this._gameStatus.set('playing');
    this._currentTurnIndex.set(0);
    this._currentQuestionIndex.set(0);
    this._answers.set([]);
  }

  submitAnswer(playerId: string, questionId: string, selectedAnswer: string, isCorrect: boolean, pointsEarned = isCorrect ? 10 : 0) {
    this._answers.update(answers => [
      ...answers,
      {
        playerId,
        questionId,
        selectedAnswer,
        isCorrect,
        pointsEarned,
        timestamp: new Date().toISOString()
      }
    ]);
  }

  resetGame() {
    this._gameStatus.set('setup');
    this._currentTurnIndex.set(0);
    this._currentQuestionIndex.set(0);
    this._answers.set([]);
  }
}
