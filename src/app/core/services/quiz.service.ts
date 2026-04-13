import { inject, Injectable, signal } from '@angular/core';
import { AIService, ReviewerDetailLevel } from './ai.service';
import { FirebaseService } from './firebase.service';
import { StorageService } from './storage.service';
import { Quiz, QuizDifficulty, QuizQuestionType, QuizSummary, ReviewerContent } from '../models/quiz.model';

@Injectable({
  providedIn: 'root'
})
export class QuizService {
  private aiService = inject(AIService);
  private firebaseService = inject(FirebaseService);
  private storageService = inject(StorageService);

  private _isGenerating = signal(false);
  readonly isGenerating = this._isGenerating.asReadonly();

  private _uploadProgress = signal(0);
  readonly uploadProgress = this._uploadProgress.asReadonly();

  private setProgress(progress: number) {
    this._uploadProgress.set(Math.max(0, Math.min(100, Math.round(progress))));
  }

  private async withGeneration<T>(task: () => Promise<T>): Promise<T> {
    this._isGenerating.set(true);
    this.setProgress(10);

    try {
      return await task();
    } finally {
      this._isGenerating.set(false);
    }
  }

  private async persistQuiz(quiz: Quiz) {
    try {
      await this.storageService.saveQuiz(quiz);
      this.setProgress(90);
    } catch (error) {
      console.warn('Failed to save locally:', error);
    }

    try {
      await this.firebaseService.saveQuiz(quiz);
      this.setProgress(95);
    } catch (error) {
      console.warn('Failed to save to Firebase:', error);
    }
  }

  private async persistReviewer(reviewer: ReviewerContent) {
    try {
      await this.storageService.saveReviewer(reviewer);
      this.setProgress(95);
    } catch (error) {
      console.warn('Failed to save reviewer locally:', error);
    }
  }

  async generateQuiz(file: File, questionCount = 10, questionTypes: QuizQuestionType[] = ['multiple-choice'], difficulty: QuizDifficulty = 'hard'): Promise<Quiz> {
    return this.withGeneration(async () => {
      this.setProgress(15);

      const extractedText = await this.extractText(file, progress => this.setProgress(15 + progress * 35));
      if (!extractedText.trim()) {
        throw new Error('No text could be extracted from the file. Please check the file content.');
      }

      this.setProgress(55);
      const quiz = await this.aiService.generateQuizWithRetry(extractedText, questionCount, questionTypes, difficulty);

      this.setProgress(80);
      quiz.title = file.name.replace(/\.[^/.]+$/, '');
      quiz.sourceFile = { name: file.name, type: file.type, size: file.size };

      await this.persistQuiz(quiz);
      this.setProgress(100);
      return quiz;
    });
  }

  async generateReviewer(file: File, detailLevel: ReviewerDetailLevel = 'minimal'): Promise<ReviewerContent> {
    return this.withGeneration(async () => {
      this.setProgress(15);

      const extractedText = await this.extractText(file, progress => this.setProgress(15 + progress * 35));
      if (!extractedText.trim()) {
        throw new Error('No text could be extracted from the file. Please check the file content.');
      }

      this.setProgress(55);
      const reviewer = await this.aiService.generateReviewer(extractedText, detailLevel);

      this.setProgress(80);
      reviewer.title = file.name.replace(/\.[^/.]+$/, '');
      reviewer.sourceFile = { name: file.name, type: file.type, size: file.size };

      await this.persistReviewer(reviewer);
      this.setProgress(100);
      return reviewer;
    });
  }

  async generateQuizFromMultipleFiles(files: File[], questionCount = 10, questionTypes: QuizQuestionType[] = ['multiple-choice'], difficulty: QuizDifficulty = 'hard'): Promise<Quiz> {
    return this.withGeneration(async () => {
      this.setProgress(15);
      const combinedText = await this.extractCombinedText(files);
      if (!combinedText.trim()) {
        throw new Error('No text could be extracted from the files.');
      }

      this.setProgress(55);
      const quiz = await this.aiService.generateQuizWithTitle(combinedText, questionCount, questionTypes, difficulty);

      this.setProgress(80);
      quiz.sourceFile = {
        name: files.map(file => file.name).join(', '),
        type: 'multiple',
        size: files.reduce((sum, file) => sum + file.size, 0)
      };

      await this.persistQuiz(quiz);
      this.setProgress(100);
      return quiz;
    });
  }

  async generateReviewerFromMultipleFiles(files: File[], detailLevel: ReviewerDetailLevel = 'minimal'): Promise<ReviewerContent> {
    return this.withGeneration(async () => {
      this.setProgress(15);
      const combinedText = await this.extractCombinedText(files);
      if (!combinedText.trim()) {
        throw new Error('No text could be extracted from the files.');
      }

      this.setProgress(55);
      const reviewer = await this.aiService.generateReviewerWithTitle(combinedText, detailLevel);

      this.setProgress(80);
      reviewer.sourceFile = {
        name: files.map(file => file.name).join(', '),
        type: 'multiple',
        size: files.reduce((sum, file) => sum + file.size, 0)
      };

      await this.persistReviewer(reviewer);
      this.setProgress(100);
      return reviewer;
    });
  }

  private async extractCombinedText(files: File[]): Promise<string> {
    let combinedText = '';

    for (let i = 0; i < files.length; i++) {
      const fileStart = 5 + (i / files.length) * 45;
      const fileEnd = 5 + ((i + 1) / files.length) * 45;
      const text = await this.extractText(files[i], progress => this.setProgress(fileStart + (fileEnd - fileStart) * progress));
      combinedText += `${text}\n\n`;
      this.setProgress(fileEnd);
    }

    return combinedText;
  }

  private async extractText(file: File, onProgress?: (progress: number) => void): Promise<string> {
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      return this.extractFromPDF(file, onProgress);
    }

    if (file.name.endsWith('.pptx') || file.type.includes('presentation')) {
      return this.extractFromPPTX(file, onProgress);
    }

    if (file.name.endsWith('.docx') || file.type.includes('word')) {
      return this.extractFromDOCX(file, onProgress);
    }

    throw new Error('Unsupported file type. Please use PDF, DOCX, or PPTX files.');
  }

  private async extractFromDOCX(file: File, onProgress?: (progress: number) => void): Promise<string> {
    const JSZip = (await import('jszip')).default;
    const arrayBuffer = await file.arrayBuffer();
    onProgress?.(0.3);
    const zip = await JSZip.loadAsync(arrayBuffer);
    const documentXml = await zip.file('word/document.xml')?.async('string');

    if (!documentXml) {
      throw new Error('Could not read document content');
    }

    const doc = new DOMParser().parseFromString(documentXml, 'text/xml');
    const paragraphs = doc.getElementsByTagName('w:p');
    let text = '';

    for (let i = 0; i < paragraphs.length; i++) {
      const paragraph = paragraphs[i];
      const texts = paragraph.getElementsByTagName('w:t');
      let paragraphText = '';

      for (let j = 0; j < texts.length; j++) {
        paragraphText += texts[j].textContent || '';
      }

      if (paragraphText.trim()) {
        text += `${paragraphText}\n`;
      }
    }

    onProgress?.(1);
    return text;
  }

  private async extractFromPDF(file: File, onProgress?: (progress: number) => void): Promise<string> {
    const globalPromise = (window as any).Promise;
    if (globalPromise && typeof globalPromise.try !== 'function') {
      globalPromise.try = (callback: () => any) => Promise.resolve().then(callback);
    }

    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('/assets/pdfjs/pdf.worker.min.mjs', document.baseURI).toString();

    const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    let text = '';
    const maxPages = Math.min(pdf.numPages, 50);

    for (let i = 1; i <= maxPages; i++) {
      const content = await (await pdf.getPage(i)).getTextContent();
      text += content.items.map((item: any) => item.str).join(' ') + '\n';
      onProgress?.(i / maxPages);
    }

    return text;
  }

  private async extractFromPPTX(file: File, onProgress?: (progress: number) => void): Promise<string> {
    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const slideFiles = Object.keys(zip.files)
      .filter(fileName => fileName.startsWith('ppt/slides/slide') && fileName.endsWith('.xml'))
      .sort((left, right) => parseInt(left.match(/slide(\d+)/)?.[1] || '0', 10) - parseInt(right.match(/slide(\d+)/)?.[1] || '0', 10));

    const slides: string[] = [];
    const maxSlides = Math.min(slideFiles.length, 30);

    for (let i = 0; i < maxSlides; i++) {
      const content = await zip.file(slideFiles[i])?.async('string');
      if (content) {
        const text = this.parseSlideText(content);
        if (text.trim()) {
          slides.push(text);
        }
      }
      onProgress?.((i + 1) / maxSlides);
    }

    return slides.join('\n\n');
  }

  private parseSlideText(xml: string): string {
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    return Array.from(doc.querySelectorAll('a\\:t, t'))
      .map(node => node.textContent?.trim())
      .filter((text): text is string => Boolean(text))
      .join(' ');
  }

  async getQuizzes(): Promise<QuizSummary[]> {
    try {
      return await this.storageService.getQuizList();
    } catch (error) {
      console.error('Failed to get quizzes:', error);
      return [];
    }
  }

  async getQuiz(id: string): Promise<Quiz | null> {
    try {
      const local = await this.storageService.getQuiz(id);
      if (local) return local;
    } catch (error) {
      console.warn('Failed to get quiz from local:', error);
    }

    try {
      return await this.firebaseService.getQuiz(id);
    } catch (error) {
      console.warn('Failed to get quiz from Firebase:', error);
      return null;
    }
  }

  async deleteQuiz(id: string): Promise<void> {
    try {
      await this.storageService.deleteQuiz(id);
    } catch (error) {
      console.warn('Failed to delete locally:', error);
    }

    try {
      await this.firebaseService.deleteQuiz(id);
    } catch (error) {
      console.warn('Failed to delete from Firebase:', error);
    }
  }
}
