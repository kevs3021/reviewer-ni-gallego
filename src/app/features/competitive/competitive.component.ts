import { Component, computed, inject, signal, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AppStateStore } from '../../core/services/app-state.store';
import { QuizService } from '../../core/services/quiz.service';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { ConfettiComponent } from '../../shared/components/confetti/confetti.component';

@Component({
  selector: 'app-competitive',
  standalone: true,
  imports: [RouterLink, FormsModule, ConfettiComponent, CommonModule, HeaderComponent],
  templateUrl: './competitive.component.html',
  styleUrl: './competitive.component.scss'
})
export class CompetitiveComponent implements OnInit, OnDestroy {
  private store = inject(AppStateStore);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private quizService = inject(QuizService);
  private timerHandle: number | null = null;
  
  showConfetti = signal(false);
  selectedAnswer = signal<string | null>(null);
  typedAnswer = signal('');
  showFeedback = signal(false);
  lastPointsEarned = signal(0);
  questionTimeLimit = signal(15);
  remainingTime = signal(15);
  timerRunning = signal(false);
  showSequenceModal = signal(false);
  showTurnModal = signal(false);
  showLeaderboardModal = signal(false);
  pendingAfterAnswer = signal<'next-player' | 'leaderboard' | 'finished' | null>(null);
  playerCount = signal(2);
  newPlayerName = signal('');
  playerSetupStep = signal(0);
  playerNames = signal<string[]>([]);
  
  gameStatus = this.store.gameStatus;
  players = this.store.players;
  currentPlayer = this.store.currentPlayer;
  currentQuestion = this.store.currentQuestion;
  currentQuestionIndex = this.store.currentQuestionIndex;
  leaderboard = this.store.leaderboard;
  winner = this.store.winner;
  currentPlayerLabel = computed(() => this.currentPlayer()?.name?.trim() || 'Player');
  currentQuestionType = computed(() => this.currentQuestion()?.type || 'multiple-choice');
  activePlayerName = computed(() => this.currentPlayer()?.name?.trim() || 'Player');
  activeQuestionNumber = computed(() => this.currentQuestionIndex() + 1);
  nextTurnLabel = computed(() => {
    const stage = this.pendingAfterAnswer();
    if (stage === 'leaderboard') return 'Show Leaderboard';
    if (stage === 'finished') return 'See Results';
    return 'Next Player';
  });
  sequencePlayers = computed(() => this.players());
  
  questions = () => this.store.getQuestions();
  
  isCorrect = () => {
    const question = this.currentQuestion();
    const answer = this.selectedAnswer() || this.typedAnswer();
    return Boolean(question && answer && this.normalizeAnswer(answer) === this.normalizeAnswer(question.correctAnswer));
  };

  timeBonusPoints = computed(() => {
    if (!this.isCorrect()) return 0;
    const limit = this.questionTimeLimit();
    const remaining = this.remainingTime();
    const ratio = limit > 0 ? remaining / limit : 0;
    return Math.max(1, Math.round(10 * ratio));
  });

  async ngOnInit() {
    const quizId = this.route.snapshot.paramMap.get('id');
    if (quizId) {
      const quiz = await this.quizService.getQuiz(quizId);
      if (quiz && quiz.questions && quiz.questions.length > 0) {
        this.store.setQuiz(quiz);
      }
    }
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  getRankText(index: number): string {
    const ranks = ['1st', '2nd', '3rd'];
    return index < 3 ? ranks[index] : (index + 1) + 'th';
  }
  
  getRankEmoji(index: number): string {
    const emojis = ['🥇', '🥈', '🥉'];
    return index < 3 ? emojis[index] : '';
  }

  setPlayerCount(count: number) {
    this.playerCount.set(count);
    this.playerNames.set([]);
    this.playerSetupStep.set(0);
  }

  setQuestionTimeLimit(seconds: number) {
    const normalized = Math.max(10, Math.min(30, Math.round(seconds)));
    this.questionTimeLimit.set(normalized);
    this.remainingTime.set(normalized);
  }

  addPlayerName() {
    const name = this.newPlayerName().trim();
    if (!name) return;
    
    this.playerNames.update(names => [...names, name]);
    this.newPlayerName.set('');
    
    if (this.playerNames().length >= this.playerCount()) {
      this.startGame();
    }
  }

  startGame() {
    const names = this.playerNames();
    if (names.length < 2) return;
    
    for (const name of names) {
      this.store.addPlayer(name);
    }
    
    this.store.startGame();
    this.setQuestionTimeLimit(this.questionTimeLimit());
    this.showSequenceModal.set(true);
  }

  selectAnswer(id: string) {
    if (this.showFeedback()) return;
    
    this.selectedAnswer.set(id);
    this.typedAnswer.set('');
    this.commitAnswer(id);
  }

  submitTypedAnswer() {
    const answer = this.typedAnswer().trim();
    if (!answer || this.showFeedback()) return;
    this.selectedAnswer.set(answer);
    this.commitAnswer(answer);
  }

  beginSequence() {
    this.showSequenceModal.set(false);
    this.openTurnModal();
  }

  beginAnswerTurn() {
    this.showTurnModal.set(false);
    this.showLeaderboardModal.set(false);
    this.selectedAnswer.set(null);
    this.typedAnswer.set('');
    this.showFeedback.set(false);
    this.lastPointsEarned.set(0);
    this.pendingAfterAnswer.set(null);
    this.resetTimer();
    this.startTimer();
  }

  continueAfterFeedback() {
    const stage = this.pendingAfterAnswer();
    if (stage === 'leaderboard') {
      this.showFeedback.set(false);
      this.showLeaderboardModal.set(true);
      this.pendingAfterAnswer.set(null);
      return;
    }

    if (stage === 'finished') {
      this.showFeedback.set(false);
      this.showLeaderboardModal.set(false);
      this.store.setGameStatus('finished');
      this.showConfetti.set(true);
      setTimeout(() => this.showConfetti.set(false), 5000);
      this.pendingAfterAnswer.set(null);
      return;
    }

    this.moveToNextPlayer();
  }

  continueFromLeaderboard() {
    this.showLeaderboardModal.set(false);
    this.showFeedback.set(false);
    this.selectedAnswer.set(null);
    this.typedAnswer.set('');
    this.lastPointsEarned.set(0);
    const nextQuestionIndex = this.currentQuestionIndex() + 1;
    const totalQuestions = this.questions().length;

    if (nextQuestionIndex >= totalQuestions) {
      this.store.setGameStatus('finished');
      this.showConfetti.set(true);
      setTimeout(() => this.showConfetti.set(false), 5000);
      return;
    }

    this.store.setCurrentQuestionIndex(nextQuestionIndex);
    this.store.setCurrentTurnIndex(0);
    this.openTurnModal();
  }

  skipToResults() {
    this.stopTimer();
    this.showLeaderboardModal.set(false);
    this.store.setGameStatus('finished');
    this.showConfetti.set(true);
    setTimeout(() => this.showConfetti.set(false), 5000);
  }

  nextTurn() {
    const players = this.players();
    if (players.length === 0 || this.questions().length === 0) {
      return;
    }

    this.moveToNextPlayer();
  }

  restartGame() {
    this.stopTimer();
    this.store.resetGame();
    this.store.setCurrentQuestionIndex(0);
    this.store.setCurrentTurnIndex(0);
    this.selectedAnswer.set(null);
    this.typedAnswer.set('');
    this.showFeedback.set(false);
    this.showConfetti.set(false);
    this.lastPointsEarned.set(0);
    this.remainingTime.set(this.questionTimeLimit());
    this.showSequenceModal.set(false);
    this.showTurnModal.set(false);
    this.showLeaderboardModal.set(false);
    this.pendingAfterAnswer.set(null);
    this.playerNames.set([]);
    this.playerSetupStep.set(0);
  }

  private commitAnswer(answer: string) {
    if (this.showFeedback()) return;

    const currentPlayer = this.currentPlayer();
    const currentQuestion = this.currentQuestion();
    if (!currentPlayer || !currentQuestion) return;

    this.stopTimer();

    const isCorrect = this.normalizeAnswer(answer) === this.normalizeAnswer(currentQuestion.correctAnswer);
    const pointsEarned = isCorrect ? this.timeBonusPoints() : 0;

    this.store.submitAnswer(currentPlayer.id, currentQuestion.id, answer, isCorrect, pointsEarned);
    this.lastPointsEarned.set(pointsEarned);
    this.showFeedback.set(true);

    if (isCorrect) {
      this.showConfetti.set(true);
      setTimeout(() => this.showConfetti.set(false), 2000);
    }

    const isLastPlayer = this.isLastPlayerForQuestion();

    if (isLastPlayer) {
      this.pendingAfterAnswer.set('leaderboard');
    } else {
      this.pendingAfterAnswer.set('next-player');
    }
  }

  private moveToNextPlayer() {
    this.showFeedback.set(false);
    this.selectedAnswer.set(null);
    this.typedAnswer.set('');
    this.lastPointsEarned.set(0);
    this.pendingAfterAnswer.set(null);
    this.stopTimer();

    const players = this.players();
    if (players.length === 0 || this.questions().length === 0) {
      return;
    }

    if (this.isLastPlayerForQuestion()) {
      this.showLeaderboardModal.set(true);
      return;
    }

    this.store.setCurrentTurnIndex(this.store.currentTurnIndex() + 1);
    this.openTurnModal();
  }

  private openTurnModal() {
    this.showTurnModal.set(true);
  }

  private startTimer() {
    this.stopTimer();
    this.remainingTime.set(this.questionTimeLimit());
    this.timerRunning.set(true);
    this.timerHandle = window.setInterval(() => {
      const next = this.remainingTime() - 1;
      if (next <= 0) {
        this.remainingTime.set(0);
        this.stopTimer();
        if (!this.showFeedback()) {
          this.commitAnswer('');
        }
        return;
      }
      this.remainingTime.set(next);
    }, 1000);
  }

  private stopTimer() {
    if (this.timerHandle !== null) {
      window.clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
    this.timerRunning.set(false);
  }

  private resetTimer() {
    this.stopTimer();
    this.remainingTime.set(this.questionTimeLimit());
  }

  private isLastPlayerForQuestion(): boolean {
    const players = this.players();
    return players.length > 0 && this.store.currentTurnIndex() >= players.length - 1;
  }

  private isLastQuestion(): boolean {
    return this.currentQuestionIndex() >= this.questions().length - 1;
  }

  private normalizeAnswer(value: string): string {
    return value.trim().toLowerCase().replace(/\s+/g, ' ');
  }
}
