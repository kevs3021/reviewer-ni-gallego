import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { AppStateStore } from '../../core/services/app-state.store';
import { QuizService } from '../../core/services/quiz.service';
import { Quiz } from '../../core/models/quiz.model';

@Component({
  selector: 'app-reviewer',
  standalone: true,
  imports: [RouterLink, CommonModule, HeaderComponent],
  templateUrl: './reviewer.component.html',
  styleUrl: './reviewer.component.scss'
})
export class ReviewerComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private quizService = inject(QuizService);
  private store = inject(AppStateStore);
  
  currentIndex = signal(0);
  selectedAnswer = signal<string | null>(null);
  typedAnswer = signal('');
  showFeedback = signal(false);
  isCompleted = signal(false);
  correctCount = signal(0);
  isLoading = signal(true);
  
  quizTitle = computed(() => this.store.currentQuiz()?.title || 'Quiz');
  questions = computed(() => this.store.currentQuiz()?.questions || []);
  currentQuestion = computed(() => this.questions()[this.currentIndex()] || null);
  currentQuestionType = computed(() => this.currentQuestion()?.type || 'multiple-choice');
  isLastQuestion = computed(() => this.currentIndex() === this.questions().length - 1);
  
  isCorrect = () => {
    const answer = this.selectedAnswer() || this.typedAnswer();
    const question = this.currentQuestion();
    return Boolean(question && answer && this.normalizeAnswer(answer) === this.normalizeAnswer(question.correctAnswer));
  };

  ngOnInit() {
    const quizId = this.route.snapshot.paramMap.get('id');
    const navigation = this.router.getCurrentNavigation();
    const quizState = navigation?.extras?.state as { quiz?: Quiz };
    
    if (quizState?.quiz) {
      this.store.setQuiz(quizState.quiz);
      this.isLoading.set(false);
    } else if (quizId) {
      this.loadQuiz(quizId);
    } else {
      this.loadDefaultQuiz();
    }
  }

  private async loadQuiz(id: string) {
    try {
      const quiz = await this.quizService.getQuiz(id);
      if (quiz && quiz.questions && quiz.questions.length > 0) {
        this.store.setQuiz(quiz);
      } else {
        this.loadDefaultQuiz();
      }
    } catch (e) {
      this.loadDefaultQuiz();
    } finally {
      this.isLoading.set(false);
    }
  }

  private loadDefaultQuiz() {
    const defaultQuiz: Quiz = {
      id: 'default',
      title: 'Sample Quiz',
      sourceFile: { name: 'Demo', type: 'demo', size: 0 },
      generatedAt: new Date().toISOString(),
      questionCount: 5,
      questions: [
        {
          id: 'q1',
          type: 'multiple-choice',
          question: 'What is the capital of France?',
          options: [
            { id: 'A', text: 'London' },
            { id: 'B', text: 'Paris' },
            { id: 'C', text: 'Berlin' },
            { id: 'D', text: 'Madrid' }
          ],
          correctAnswer: 'B',
          explanation: 'Paris is the capital and most populous city of France.'
        },
        {
          id: 'q2',
          type: 'multiple-choice',
          question: 'What is 2 + 2?',
          options: [
            { id: 'A', text: '3' },
            { id: 'B', text: '4' },
            { id: 'C', text: '5' },
            { id: 'D', text: '6' }
          ],
          correctAnswer: 'B',
          explanation: '2 + 2 equals 4.'
        },
        {
          id: 'q3',
          type: 'multiple-choice',
          question: 'Which planet is known as the Red Planet?',
          options: [
            { id: 'A', text: 'Venus' },
            { id: 'B', text: 'Mars' },
            { id: 'C', text: 'Jupiter' },
            { id: 'D', text: 'Saturn' }
          ],
          correctAnswer: 'B',
          explanation: 'Mars appears red due to iron oxide on its surface.'
        },
        {
          id: 'q4',
          type: 'multiple-choice',
          question: 'What is the largest ocean on Earth?',
          options: [
            { id: 'A', text: 'Atlantic Ocean' },
            { id: 'B', text: 'Indian Ocean' },
            { id: 'C', text: 'Arctic Ocean' },
            { id: 'D', text: 'Pacific Ocean' }
          ],
          correctAnswer: 'D',
          explanation: 'The Pacific Ocean is the largest ocean, covering about 63 million square miles.'
        },
        {
          id: 'q5',
          type: 'multiple-choice',
          question: 'Who wrote "Romeo and Juliet"?',
          options: [
            { id: 'A', text: 'Charles Dickens' },
            { id: 'B', text: 'William Shakespeare' },
            { id: 'C', text: 'Jane Austen' },
            { id: 'D', text: 'Mark Twain' }
          ],
          correctAnswer: 'B',
          explanation: 'William Shakespeare wrote Romeo and Juliet around 1594-1596.'
        }
      ]
    };
    this.store.setQuiz(defaultQuiz);
    this.isLoading.set(false);
  }

  selectAnswer(id: string) {
    if (this.showFeedback()) return;
    this.selectedAnswer.set(id);
    this.typedAnswer.set('');
    this.showFeedback.set(true);
    if (this.isCorrect()) {
      this.correctCount.update(c => c + 1);
    }
  }

  submitTypedAnswer() {
    const answer = this.typedAnswer().trim();
    if (!answer || this.showFeedback()) return;
    this.selectAnswer(answer);
  }

  nextQuestion() {
    if (this.isLastQuestion()) {
      this.isCompleted.set(true);
    } else {
      this.currentIndex.update(i => i + 1);
      this.selectedAnswer.set(null);
      this.typedAnswer.set('');
      this.showFeedback.set(false);
    }
  }

  goToQuestion(index: number) {
    this.currentIndex.set(index);
    this.selectedAnswer.set(null);
    this.showFeedback.set(false);
  }

  restart() {
    this.currentIndex.set(0);
    this.selectedAnswer.set(null);
    this.typedAnswer.set('');
    this.showFeedback.set(false);
    this.isCompleted.set(false);
    this.correctCount.set(0);
  }

  private normalizeAnswer(value: string): string {
    return value.trim().toLowerCase().replace(/\s+/g, ' ');
  }
}
