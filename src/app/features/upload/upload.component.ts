import { Component, signal, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { QuizService } from '../../core/services/quiz.service';
import { ErrorHandlerService } from '../../core/services/error-handler.service';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { QuizQuestionType } from '../../core/models/quiz.model';
import { ReviewerDetailLevel } from '../../core/services/ai.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, HeaderComponent, RouterLink],
  templateUrl: './upload.component.html',
  styleUrl: './upload.component.scss'
})
export class UploadComponent implements OnInit {
  private quizService = inject(QuizService);
  private errorHandler = inject(ErrorHandlerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  
  isDragOver = signal(false);
  isLoading = signal(false);
  uploadProgress = this.quizService.uploadProgress;
  error = signal<string | null>(null);
  questionCount = signal(10);
  reviewerDetail = signal<ReviewerDetailLevel>('minimal');
  mode = signal<'quiz' | 'reviewer'>('quiz');
  quizDifficulty = signal<'easy' | 'hard'>('hard');
  questionTypes = signal<QuizQuestionType[]>(['multiple-choice']);
  readonly questionTypeOptions: Array<{ value: QuizQuestionType; label: string; description: string }> = [
    { value: 'multiple-choice', label: 'Multiple choice', description: 'Classic options with one correct answer' },
    { value: 'true-false', label: 'True / False', description: 'Quick checks with only two choices' },
    { value: 'identification', label: 'Identification', description: 'Short-answer style recall questions' }
  ];
  files = signal<File[]>([]);

  ngOnInit() {
    const presetMode = this.route.snapshot.queryParamMap.get('mode');
    if (presetMode === 'quiz' || presetMode === 'reviewer') {
      this.mode.set(presetMode);
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
    
    const files = event.dataTransfer?.files;
    if (files?.length) {
      this.addFiles(Array.from(files));
    }
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.addFiles(Array.from(input.files));
      input.value = '';
    }
  }

  addFiles(newFiles: File[]) {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const validExtensions = ['.pdf', '.pptx', '.docx'];
    const maxSize = 100 * 1024 * 1024;
    
    for (const file of newFiles) {
      const isValidType = validTypes.includes(file.type) || validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
      const isValidSize = file.size <= maxSize;
      
      if (isValidType && isValidSize) {
        this.files.update(current => [...current, file]);
      } else if (!isValidType) {
        this.error.set(`Unsupported file: ${file.name}. Use PDF, DOCX, or PPTX.`);
      } else if (!isValidSize) {
        this.error.set(`File too large: ${file.name}. Max 100MB.`);
      }
    }
  }

  removeFile(file: File) {
    this.files.update(current => current.filter(f => f !== file));
  }

  clearFiles() {
    this.files.set([]);
  }

  onQuestionCountChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.questionCount.set(parseInt(input.value, 10));
  }

  isQuestionTypeSelected(type: QuizQuestionType): boolean {
    return this.questionTypes().includes(type);
  }

  toggleQuestionType(type: QuizQuestionType, checked: boolean) {
    if (checked) {
      if (!this.isQuestionTypeSelected(type)) {
        this.questionTypes.update(current => [...current, type]);
      }
      return;
    }

    const current = this.questionTypes();
    if (current.length <= 1) {
      return;
    }

    this.questionTypes.update(values => values.filter(value => value !== type));
  }

  setReviewerDetail(detail: ReviewerDetailLevel) {
    this.reviewerDetail.set(detail);
  }

  setQuizDifficulty(level: 'easy' | 'hard') {
    this.quizDifficulty.set(level);
  }

  processFiles() {
    if (this.files().length === 0) return;
    this.processFile();
  }

  private async processFile() {
    this.error.set(null);
    this.isLoading.set(true);
    
    try {
      if (this.mode() === 'quiz') {
        await this.quizService.generateQuizFromMultipleFiles(this.files(), this.questionCount(), this.questionTypes(), this.quizDifficulty());
        this.router.navigate(['/app/dashboard']);
      } else {
        await this.quizService.generateReviewerFromMultipleFiles(this.files(), this.reviewerDetail());
        this.router.navigate(['/app/dashboard']);
      }
    } catch (error: any) {
      this.errorHandler.handleError(error);
      this.error.set(error.message || `Failed to generate ${this.mode()}. Please try again.`);
    } finally {
      this.isLoading.set(false);
    }
  }
}
