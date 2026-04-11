import { Injectable, signal } from '@angular/core';
import { Quiz, QuizSummary, ReviewerContent } from '../models/quiz.model';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private db: IDBDatabase | null = null;
  private readonly dbName = 'ReviewerNIGallego';
  private readonly version = 2;
  private initialized = signal(false);

  async init(): Promise<void> {
    if (this.initialized()) return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        this.initialized.set(true);
        resolve();
      };

      request.onupgradeneeded = event => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains('quizzes')) {
          const quizzes = db.createObjectStore('quizzes', { keyPath: 'id' });
          quizzes.createIndex('generatedAt', 'generatedAt');
          quizzes.createIndex('title', 'title');
        }

        if (!db.objectStoreNames.contains('sessions')) {
          const sessions = db.createObjectStore('sessions', { keyPath: 'id' });
          sessions.createIndex('quizId', 'quizId');
        }

        if (!db.objectStoreNames.contains('reviewers')) {
          const reviewers = db.createObjectStore('reviewers', { keyPath: 'id' });
          reviewers.createIndex('generatedAt', 'generatedAt');
          reviewers.createIndex('title', 'title');
        }
      };
    });
  }

  private async withStore<T>(
    storeName: 'quizzes' | 'sessions' | 'reviewers',
    mode: IDBTransactionMode,
    run: (store: IDBObjectStore, resolve: (value: T) => void, reject: (reason?: unknown) => void) => void
  ): Promise<T> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], mode);
      run(transaction.objectStore(storeName), resolve, reject);
    });
  }

  async saveQuiz(quiz: Quiz): Promise<void> {
    return this.withStore('quizzes', 'readwrite', (store, resolve, reject) => {
      const request = store.put(quiz);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getQuiz(id: string): Promise<Quiz | null> {
    return this.withStore('quizzes', 'readonly', (store, resolve, reject) => {
      const request = store.get(id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async getQuizList(): Promise<QuizSummary[]> {
    return this.withStore('quizzes', 'readonly', (store, resolve, reject) => {
      const request = store.getAll();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const quizzes = request.result as Quiz[];
        resolve(quizzes.map(quiz => ({
          id: quiz.id,
          title: quiz.title || 'Untitled',
          questionCount: quiz.questions?.length || quiz.questionCount || 0,
          generatedAt: quiz.generatedAt,
          synced: true
        })));
      };
    });
  }

  async deleteQuiz(id: string): Promise<void> {
    return this.withStore('quizzes', 'readwrite', (store, resolve, reject) => {
      const request = store.delete(id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async saveSession(session: any): Promise<void> {
    return this.withStore('sessions', 'readwrite', (store, resolve, reject) => {
      const request = store.put(session);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getSession(id: string): Promise<any | null> {
    return this.withStore('sessions', 'readonly', (store, resolve, reject) => {
      const request = store.get(id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async saveReviewer(reviewer: ReviewerContent): Promise<void> {
    return this.withStore('reviewers', 'readwrite', (store, resolve, reject) => {
      const request = store.put(reviewer);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getReviewer(id: string): Promise<ReviewerContent | null> {
    return this.withStore('reviewers', 'readonly', (store, resolve, reject) => {
      const request = store.get(id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async getReviewerList(): Promise<ReviewerContent[]> {
    return this.withStore('reviewers', 'readonly', (store, resolve, reject) => {
      const request = store.getAll();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const reviewers = request.result as ReviewerContent[];
        resolve([...reviewers].sort((left, right) => new Date(right.generatedAt).getTime() - new Date(left.generatedAt).getTime()));
      };
    });
  }

  async deleteReviewer(id: string): Promise<void> {
    return this.withStore('reviewers', 'readwrite', (store, resolve, reject) => {
      const request = store.delete(id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}
