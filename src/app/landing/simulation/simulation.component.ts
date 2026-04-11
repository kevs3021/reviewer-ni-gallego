import { Component, ElementRef, ViewChild, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { Quiz } from '../../core/models/quiz.model';

type SimulationStage = 'intro' | 'chooser' | 'loading' | 'quiz' | 'complete';

@Component({
  selector: 'app-simulation',
  standalone: true,
  imports: [RouterLink, HeaderComponent, FooterComponent],
  templateUrl: './simulation.component.html'
})
export class SimulationComponent {
  stage = signal<SimulationStage>('intro');
  showSamplePicker = signal(false);
  showPreviewModal = signal(false);
  isLoading = signal(false);
  loadingText = signal('Preparing the sample deck...');
  error = signal<string | null>(null);
  quiz = signal<Quiz | null>(null);
  currentIndex = signal(0);
  selectedAnswer = signal<string | null>(null);
  showFeedback = signal(false);
  score = signal(0);
  private pptxPreviewer: any = null;

  @ViewChild('pptxPreviewHost') pptxPreviewHost?: ElementRef<HTMLDivElement>;

  readonly sampleFile = {
    name: 'example.pptx',
    typeLabel: 'PPTX sample',
    description: 'Informative writing deck'
  };

  readonly steps = [
    {
      step: '01',
      title: 'Reveal the sample file',
      text: 'Tap upload to show the example.pptx fixture used for this demo.'
    },
    {
      step: '02',
      title: 'Simulate generation',
      text: 'A short loading state mimics the real quiz generation flow.'
    },
    {
      step: '03',
      title: 'Review the quiz',
      text: 'Answer the questions to see how the reviewer experience behaves.'
    }
  ];

  currentQuestion = computed(() => this.quiz()?.questions[this.currentIndex()] ?? null);
  totalQuestions = computed(() => this.quiz()?.questions.length ?? 0);
  progress = computed(() => {
    const total = this.totalQuestions();
    if (!total) return 0;
    return ((this.currentIndex() + (this.stage() === 'complete' ? 0 : 1)) / total) * 100;
  });
  isCurrentAnswerCorrect = computed(() => {
    const question = this.currentQuestion();
    const selected = this.selectedAnswer();
    return Boolean(question && selected && selected === question.correctAnswer);
  });

  openUploadPicker() {
    this.error.set(null);
    this.showSamplePicker.set(true);
    this.stage.set('chooser');
  }

  async openSamplePreview() {
    this.error.set(null);
    this.showPreviewModal.set(true);
    this.isLoading.set(true);
    this.loadingText.set('Loading example.pptx preview...');

    try {
      const response = await fetch('/example.pptx', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Could not load example.pptx (${response.status})`);
      }

      const arrayBuffer = await response.arrayBuffer();
      await new Promise(resolve => setTimeout(resolve, 0));
      await this.renderPptxPreview(arrayBuffer);
    } catch (error: any) {
      this.error.set(error?.message || 'Failed to open the PowerPoint preview.');
      this.showPreviewModal.set(false);
    } finally {
      this.isLoading.set(false);
    }
  }

  async continueFromPreview() {
    this.closePreviewModal();
    await this.launchSimulation();
  }

  closePreviewModal() {
    this.destroyPptxPreview();
    this.showPreviewModal.set(false);
  }

  async launchSimulation() {
    this.error.set(null);
    this.stage.set('loading');
    this.isLoading.set(true);
    this.loadingText.set('Loading example.pptx and preparing the sample quiz...');

    try {
      await new Promise(resolve => setTimeout(resolve, 1100));

      const response = await fetch('/examplequiz.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Could not load examplequiz.json (${response.status})`);
      }

      const data = await response.json() as Quiz;
      this.quiz.set(data);
      this.currentIndex.set(0);
      this.selectedAnswer.set(null);
      this.showFeedback.set(false);
      this.score.set(0);
      this.stage.set('quiz');
    } catch (error: any) {
      this.error.set(error?.message || 'Failed to load the simulation quiz.');
      this.stage.set('chooser');
    } finally {
      this.isLoading.set(false);
    }
  }

  private async renderPptxPreview(arrayBuffer: ArrayBuffer) {
    this.destroyPptxPreview();

    await this.waitForNextFrame();

    const host = this.pptxPreviewHost?.nativeElement;
    if (!host) {
      throw new Error('Preview host is not ready.');
    }

    host.innerHTML = '';
    const { init } = await import('pptx-preview');
    const viewport = this.getPreviewViewport(host);
    const previewer = init(host, {
      width: viewport.width,
      height: viewport.height,
      mode: 'list'
    }) as any;

    this.pptxPreviewer = previewer;

    await previewer.preview(arrayBuffer);
  }

  private getPreviewViewport(host: HTMLElement) {
    const rect = host.getBoundingClientRect();
    const computed = window.getComputedStyle(host);
    const width = Math.floor(rect.width || host.clientWidth || parseFloat(computed.width) || 960);
    const height = Math.floor(rect.height || host.clientHeight || parseFloat(computed.height) || 620);

    return {
      width: Math.max(width, 320),
      height: Math.max(height, 480)
    };
  }

  private waitForNextFrame() {
    return new Promise<void>(resolve => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
  }

  private destroyPptxPreview() {
    this.pptxPreviewer?.destroy?.();
    this.pptxPreviewer = null;
    if (this.pptxPreviewHost?.nativeElement) {
      this.pptxPreviewHost.nativeElement.innerHTML = '';
    }
  }

  chooseAnswer(optionId: string) {
    const question = this.currentQuestion();
    if (!question || this.showFeedback()) return;

    this.selectedAnswer.set(optionId);
    this.showFeedback.set(true);

    if (optionId === question.correctAnswer) {
      this.score.update(value => value + 1);
    }
  }

  nextQuestion() {
    const quiz = this.quiz();
    if (!quiz || !this.showFeedback()) return;

    if (this.currentIndex() < quiz.questions.length - 1) {
      this.currentIndex.update(value => value + 1);
      this.selectedAnswer.set(null);
      this.showFeedback.set(false);
    } else {
      this.stage.set('complete');
    }
  }

  restartSimulation() {
    this.stage.set('intro');
    this.showSamplePicker.set(false);
    this.showPreviewModal.set(false);
    this.isLoading.set(false);
    this.error.set(null);
    this.quiz.set(null);
    this.currentIndex.set(0);
    this.selectedAnswer.set(null);
    this.showFeedback.set(false);
    this.score.set(0);
    this.destroyPptxPreview();
  }
}
