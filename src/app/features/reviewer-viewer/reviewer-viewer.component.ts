import { CommonModule } from '@angular/common';
import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { ReviewerContent } from '../../core/models/quiz.model';
import { StorageService } from '../../core/services/storage.service';

@Component({
  selector: 'app-reviewer-viewer',
  standalone: true,
  imports: [CommonModule, HeaderComponent, RouterLink],
  template: `
    <app-header [isAppPage]="true"></app-header>
    <main class="mx-auto max-w-5xl px-4 py-8">
      @if (reviewer(); as review) {
        <div class="rounded-[2rem] border border-pink-100 bg-white/85 p-6 shadow-[0_24px_70px_-35px_rgba(190,24,93,0.28)] backdrop-blur dark:border-slate-700 dark:bg-slate-950/80">
          <div class="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <a routerLink="/app/dashboard" class="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:bg-slate-800 dark:hover:text-pink-200">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </a>

            <button (click)="openPdfPreview()" class="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-pink-500/25 transition duration-500 ease-out hover:-translate-y-0.5 hover:shadow-pink-500/35 dark:from-pink-500 dark:to-rose-400">
              Preview PDF
            </button>
          </div>

          <div class="mx-auto max-w-3xl">
            <h1 class="text-center text-3xl font-semibold text-slate-950 dark:text-slate-50">
              {{ review.title }}
            </h1>

            <div class="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <span class="rounded-full border border-pink-200 bg-pink-50 px-3 py-1 font-medium text-pink-700 dark:border-pink-900/40 dark:bg-pink-950/40 dark:text-pink-200">
                Source: {{ review.sourceFile.name }}
              </span>
              <span class="rounded-full border border-pink-200 bg-white px-3 py-1 font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300">
                Generated: {{ review.generatedAt | date:'mediumDate' }}
              </span>
              <span class="rounded-full border border-pink-200 bg-white px-3 py-1 font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300">
                Key points: {{ review.keyPoints.length }}
              </span>
            </div>

            <article class="mt-8 rounded-[1.75rem] border border-pink-100 bg-white/80 p-6 shadow-[0_18px_60px_-38px_rgba(190,24,93,0.28)] dark:border-slate-700 dark:bg-slate-950/70">
              <section>
                <h2 class="text-sm font-semibold uppercase tracking-[0.35em] text-pink-500 dark:text-pink-300">Introduction</h2>
                <p class="mt-4 text-base leading-8 text-slate-700 dark:text-slate-300">
                  {{ review.introduction }}
                </p>
              </section>

              <section class="mt-8 border-t border-pink-100 pt-8 dark:border-slate-800">
                <h2 class="text-sm font-semibold uppercase tracking-[0.35em] text-pink-500 dark:text-pink-300">Context</h2>
                <div class="mt-5 space-y-6">
                  @for (kp of review.keyPoints; track kp.id; let i = $index) {
                    <article class="rounded-[1.35rem] border border-pink-100/80 bg-pink-50/40 p-5 dark:border-slate-700 dark:bg-slate-900/50">
                      <div class="flex items-start gap-4">
                        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 text-sm font-semibold text-white shadow-sm">
                          {{ i + 1 }}
                        </div>
                        <div class="min-w-0 flex-1">
                          <h3 class="text-lg font-semibold text-slate-950 dark:text-slate-50">
                            {{ kp.title || kp.keywords[0] }}
                          </h3>
                          <p class="mt-2 text-base leading-7 text-slate-700 dark:text-slate-300">
                            {{ kp.content }}
                          </p>
                          @if (kp.keywords.length) {
                            <p class="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                              <span class="font-semibold text-slate-800 dark:text-slate-200">Keywords:</span>
                              @for (keyword of kp.keywords; track keyword; let last = $last) {
                                <span class="font-semibold text-pink-700 dark:text-pink-200">{{ keyword }}</span>@if (!last) {<span>, </span>}
                              }
                            </p>
                          }
                          @if (kp.subPoints?.length) {
                            <ul class="mt-3 space-y-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
                              @for (subPoint of kp.subPoints; track subPoint) {
                                <li class="flex gap-2">
                                  <span class="mt-2 h-1.5 w-1.5 rounded-full bg-pink-500"></span>
                                  <span>{{ subPoint }}</span>
                                </li>
                              }
                            </ul>
                          }
                        </div>
                      </div>
                    </article>
                  }
                </div>
              </section>

              <section class="mt-8 border-t border-pink-100 pt-8 dark:border-slate-800">
                <h2 class="text-sm font-semibold uppercase tracking-[0.35em] text-pink-500 dark:text-pink-300">Conclusion</h2>
                <p class="mt-4 text-base leading-8 text-slate-700 dark:text-slate-300">
                  {{ review.conclusion }}
                </p>
              </section>
            </article>
          </div>
        </div>
      } @else {
        <div class="rounded-[2rem] border border-pink-100 bg-white/85 p-8 text-center shadow-[0_24px_70px_-35px_rgba(190,24,93,0.28)] dark:border-slate-700 dark:bg-slate-950/80">
          <p class="text-slate-600 dark:text-slate-300">No reviewer content found.</p>
          <button (click)="goBack()" class="mt-4 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-pink-500/25 transition hover:-translate-y-0.5 hover:shadow-pink-500/35 dark:from-pink-500 dark:to-rose-400">
            Go Back
          </button>
        </div>
      }
    </main>

    @if (showPdfPreview()) {
      <div class="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-sm">
        <div class="relative w-full max-w-6xl overflow-hidden rounded-[2rem] border border-pink-100 bg-white shadow-[0_30px_100px_-30px_rgba(15,23,42,0.5)] dark:border-slate-700 dark:bg-slate-950">
          <div class="flex items-center justify-between gap-4 border-b border-pink-100 px-5 py-4 dark:border-slate-800">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.3em] text-pink-500 dark:text-pink-300">PDF preview</p>
              <h2 class="mt-2 text-xl font-semibold text-slate-950 dark:text-slate-50">
                {{ reviewerTitle() }}.pdf
              </h2>
            </div>
            <button type="button" (click)="closePdfPreview()" class="rounded-full border border-pink-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-pink-300 hover:bg-pink-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800">
              Close
            </button>
          </div>

          <div class="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div class="relative min-h-[70vh] overflow-hidden rounded-[1.75rem] border border-pink-100 bg-white dark:border-slate-800 dark:bg-slate-900">
              @if (isBuildingPdf()) {
                <div class="absolute inset-0 flex items-center justify-center bg-white/90 dark:bg-slate-950/80">
                  <div class="text-center">
                    <div class="mx-auto h-16 w-16 animate-spin rounded-[1.5rem] border-4 border-pink-500 border-t-transparent"></div>
                    <p class="mt-4 text-sm font-semibold uppercase tracking-[0.3em] text-pink-500 dark:text-pink-300">Preparing PDF</p>
                  </div>
                </div>
              } @else if (pdfPreviewSrc()) {
                <iframe [src]="pdfPreviewSrc()!" class="h-[70vh] w-full" title="Reviewer PDF preview"></iframe>
              }
            </div>

            <aside class="rounded-[1.5rem] border border-pink-100 bg-pink-50/70 p-5 dark:border-pink-900/30 dark:bg-slate-950/40">
              <p class="text-xs font-semibold uppercase tracking-[0.3em] text-pink-500 dark:text-pink-300">Preview actions</p>
              <p class="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                Review the PDF first, then export it when everything looks right.
              </p>

              <div class="mt-5 grid gap-2">
                <button
                  type="button"
                  (click)="setPdfVariant('detailed')"
                  class="rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition"
                  [ngClass]="{
                    'border-pink-300 bg-pink-50 text-pink-800 shadow-sm dark:border-pink-800/50 dark:bg-pink-950/30 dark:text-pink-200': pdfVariant() === 'detailed',
                    'border-pink-200 bg-white/80 text-slate-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-200': pdfVariant() !== 'detailed'
                  }"
                >
                  Detailed PDF
                  <span class="mt-1 block text-xs font-normal leading-6 text-slate-500 dark:text-slate-400">
                    Introduction, context, conclusion, descriptions, keywords, and sub-points.
                  </span>
                </button>

                <button
                  type="button"
                  (click)="setPdfVariant('simplified')"
                  class="rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition"
                  [ngClass]="{
                    'border-pink-300 bg-pink-50 text-pink-800 shadow-sm dark:border-pink-800/50 dark:bg-pink-950/30 dark:text-pink-200': pdfVariant() === 'simplified',
                    'border-pink-200 bg-white/80 text-slate-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-200': pdfVariant() !== 'simplified'
                  }"
                >
                  Simplified PDF
                  <span class="mt-1 block text-xs font-normal leading-6 text-slate-500 dark:text-slate-400">
                    Key points and keywords only, with no descriptions or sub-points.
                  </span>
                </button>
              </div>

              <div class="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  (click)="downloadPdf()"
                  [disabled]="!pdfBlob()"
                  class="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/25 transition duration-500 ease-out hover:-translate-y-0.5 hover:shadow-pink-500/35 disabled:cursor-not-allowed disabled:opacity-50 dark:from-pink-500 dark:to-rose-400"
                >
                  Export PDF
                </button>
                <button
                  type="button"
                  (click)="closePdfPreview()"
                  class="inline-flex items-center justify-center rounded-full border border-pink-200 bg-white/85 px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition duration-500 ease-out hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:bg-slate-800 dark:hover:text-pink-200"
                >
                  Back to reviewer
                </button>
              </div>

              @if (pdfError()) {
                <div class="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
                  {{ pdfError() }}
                </div>
              }
            </aside>
          </div>
        </div>
      </div>
    }
  `
})
export class ReviewerViewerComponent implements OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private storageService = inject(StorageService);
  private sanitizer = inject(DomSanitizer);

  reviewer = signal<ReviewerContent | null>(null);
  reviewerTitle = computed(() => this.reviewer()?.title || 'reviewer');
  showPdfPreview = signal(false);
  isBuildingPdf = signal(false);
  pdfVariant = signal<'detailed' | 'simplified'>('detailed');
  pdfBlob = signal<Blob | null>(null);
  pdfPreviewUrl = signal<string | null>(null);
  pdfPreviewSrc = signal<SafeResourceUrl | null>(null);
  pdfError = signal<string | null>(null);

  async ngOnInit() {
    const state = history.state;
    if (state && state['reviewer']) {
      this.reviewer.set(state['reviewer']);
      return;
    }

    const reviewerId = this.route.snapshot.paramMap.get('id');
    if (reviewerId) {
      try {
        const reviewer = await this.storageService.getReviewer(reviewerId);
        this.reviewer.set(reviewer);
      } catch (error) {
        console.error('Failed to load reviewer:', error);
      }
    }
  }

  ngOnDestroy() {
    this.clearPdfPreview();
  }

  goBack() {
    this.router.navigate(['/app/dashboard']);
  }

  async openPdfPreview() {
    const reviewer = this.reviewer();
    if (!reviewer) return;

    this.showPdfPreview.set(true);
    await this.buildPdfPreview();
  }

  closePdfPreview() {
    this.showPdfPreview.set(false);
    this.clearPdfPreview();
  }

  async setPdfVariant(variant: 'detailed' | 'simplified') {
    if (this.pdfVariant() === variant) return;
    this.pdfVariant.set(variant);

    if (this.showPdfPreview()) {
      await this.buildPdfPreview();
    }
  }

  downloadPdf() {
    const reviewer = this.reviewer();
    const blob = this.pdfBlob();
    if (!reviewer || !blob) return;

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${reviewer.title || 'reviewer'}.pdf`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  private clearPdfPreview() {
    const url = this.pdfPreviewUrl();
    if (url) {
      URL.revokeObjectURL(url);
    }

    this.pdfBlob.set(null);
    this.pdfPreviewUrl.set(null);
    this.pdfPreviewSrc.set(null);
  }

  private async buildPdfPreview() {
    const reviewer = this.reviewer();
    if (!reviewer) return;

    this.clearPdfPreview();
    this.pdfError.set(null);
    this.isBuildingPdf.set(true);

    try {
      const blob = await this.createPdfBlob(reviewer, this.pdfVariant());
      const url = URL.createObjectURL(blob);
      this.pdfBlob.set(blob);
      this.pdfPreviewUrl.set(url);
      this.pdfPreviewSrc.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
    } catch (error: any) {
      console.error('PDF preview failed:', error);
      this.pdfError.set(error?.message || 'Failed to build the PDF preview.');
    } finally {
      this.isBuildingPdf.set(false);
    }
  }

  private async createPdfBlob(reviewer: ReviewerContent, variant: 'detailed' | 'simplified'): Promise<Blob> {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    const margin = 18;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - margin * 2;
    let y = 20;

    const ensureSpace = (needed: number) => {
      if (y + needed > pageHeight - 18) {
        doc.addPage();
        y = 20;
      }
    };

    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(reviewer.title, pageWidth / 2, y, { align: 'center' });
    y += 14;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(107, 114, 128);
    doc.text(`Generated on ${new Date(reviewer.generatedAt).toLocaleString()}`, pageWidth / 2, y, { align: 'center' });
    y += 14;

    const renderSection = (title: string, blocks: string[]) => {
      ensureSpace(24);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(236, 72, 153);
      doc.text(title, margin, y);
      y += 8;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(55, 65, 81);

      for (const block of blocks) {
        const lines = doc.splitTextToSize(block, maxWidth);
        ensureSpace(lines.length * 5 + 6);
        doc.text(lines, margin, y);
        y += lines.length * 5 + 6;
      }

      y += 4;
    };

    if (variant === 'detailed') {
      renderSection('Introduction', [reviewer.introduction]);

      ensureSpace(24);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(236, 72, 153);
      doc.text('Context', margin, y);
      y += 10;

      reviewer.keyPoints.forEach((kp, index) => {
        const title = kp.title || kp.keywords?.[0] || 'Key point';
        const keywordPhrase = kp.keywords?.[0] || title;
        const summary = kp.content;
        const summaryLines = doc.splitTextToSize(`${index + 1}. ${title} - ${summary}`, maxWidth);
        const subPointCount = kp.subPoints?.length || 0;
        const blockHeight = summaryLines.length * 5 + 10 + (subPointCount * 5);

        ensureSpace(blockHeight);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10.5);
        doc.setTextColor(55, 65, 81);
        doc.text(summaryLines, margin, y);
        y += summaryLines.length * 5 + 3;

        const keywordsLabel = 'Keywords: ';
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(75, 85, 99);
        doc.text(keywordsLabel, margin + 6, y);
        const keywordX = margin + 6 + doc.getTextWidth(keywordsLabel);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(17, 24, 39);
        doc.text(keywordPhrase, keywordX, y);
        y += 6;

        if (kp.subPoints?.length) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(75, 85, 99);
          for (const subPoint of kp.subPoints) {
            const subPointLinesWrapped = doc.splitTextToSize(`- ${subPoint}`, maxWidth - 6);
            doc.text(subPointLinesWrapped, margin + 6, y);
            y += subPointLinesWrapped.length * 5 + 2;
          }
        }

        y += 6;
      });

      renderSection('Conclusion', [reviewer.conclusion]);
    } else {
      ensureSpace(24);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(236, 72, 153);
      doc.text('Key Points', margin, y);
      y += 10;

      reviewer.keyPoints.forEach((kp, index) => {
        const title = kp.title || kp.keywords?.[0] || 'Key point';
        const keywordPhrase = kp.keywords?.[0] || title;
        const titleLines = doc.splitTextToSize(`${index + 1}. ${title}`, maxWidth);
        ensureSpace(titleLines.length * 5 + 8);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(17, 24, 39);
        doc.text(titleLines, margin, y);
        y += titleLines.length * 5 + 3;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10.2);
        doc.setTextColor(75, 85, 99);
        doc.text('Keywords: ', margin + 6, y);
        const keywordX = margin + 6 + doc.getTextWidth('Keywords: ');
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(17, 24, 39);
        doc.text(keywordPhrase, keywordX, y);
        y += 8;

        y += 4;
      });
    }

    return doc.output('blob');
  }
}


