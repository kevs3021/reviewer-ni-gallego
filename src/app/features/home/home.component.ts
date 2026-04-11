import { Component, computed, signal, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz.service';
import { AppStateStore } from '../../core/services/app-state.store';
import { FirebaseService } from '../../core/services/firebase.service';
import { StorageService } from '../../core/services/storage.service';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { QuizSummary, ReviewerContent } from '../../core/models/quiz.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, HeaderComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private quizService = inject(QuizService);
  private store = inject(AppStateStore);
  private router = inject(Router);
  private firebaseService = inject(FirebaseService);
  private storageService = inject(StorageService);
  
  quizzes = signal<QuizSummary[]>([]);
  reviewers = signal<ReviewerContent[]>([]);
  isLoading = signal(true);
  currentUser = this.firebaseService.currentUser;
  quizCount = computed(() => this.quizzes().length);
  reviewerCount = computed(() => this.reviewers().length);
  totalQuestions = computed(() => this.quizzes().reduce((sum, quiz) => sum + (quiz.questionCount || 0), 0));
  totalKeyPoints = computed(() => this.reviewers().reduce((sum, reviewer) => sum + (reviewer.keyPoints?.length || 0), 0));
  
  ngOnInit() {
    void this.loadDashboardData();
  }
  
  private async loadDashboardData() {
    this.isLoading.set(true);

    try {
      const [quizResult, reviewerResult] = await Promise.allSettled([
        this.quizService.getQuizzes(),
        this.storageService.getReviewerList()
      ]);

      if (quizResult.status === 'fulfilled') {
        this.quizzes.set(quizResult.value);
        this.store.setQuizList(quizResult.value);
      } else {
        console.error('Failed to load quizzes:', quizResult.reason);
      }

      if (reviewerResult.status === 'fulfilled') {
        this.reviewers.set(reviewerResult.value);
      } else {
        console.error('Failed to load reviewers:', reviewerResult.reason);
      }
    } finally {
      this.isLoading.set(false);
    }
  }
  
  async deleteQuiz(id: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this quiz?')) return;
    
    try {
      await this.quizService.deleteQuiz(id);
      this.quizzes.update(list => list.filter(q => q.id !== id));
      this.store.removeFromQuizList(id);
    } catch (e) {
      console.error('Failed to delete quiz:', e);
    }
  }

  async deleteReviewer(id: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();

    if (!confirm('Are you sure you want to delete this reviewer?')) return;

    try {
      await this.storageService.deleteReviewer(id);
      this.reviewers.update(list => list.filter(reviewer => reviewer.id !== id));
    } catch (e) {
      console.error('Failed to delete reviewer:', e);
    }
  }
  
  formatDate(dateString: string): string {
    if (!dateString) return 'Unknown date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  }
  
  navigateToReviewer(quizId: string) {
    this.router.navigate(['/app/reviewer', quizId]);
  }
  
  navigateToCompetitive(quizId: string) {
    this.router.navigate(['/app/competitive', quizId]);
  }

  navigateToReviewerViewer(reviewer: ReviewerContent) {
    this.router.navigate(['/app/reviewer-viewer', reviewer.id], { state: { reviewer } });
  }

  formatReviewerDate(dateString: string): string {
    if (!dateString) return 'Unknown date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
}
