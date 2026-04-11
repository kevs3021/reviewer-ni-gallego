import { Injectable, inject, signal } from '@angular/core';
import { Auth, GoogleAuthProvider, User, onAuthStateChanged, signInWithPopup, signOut } from '@angular/fire/auth';
import { Firestore, Query, Timestamp, addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, updateDoc, where } from '@angular/fire/firestore';
import { Quiz, QuizSummary } from '../models/quiz.model';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private firestore = inject(Firestore);
  private auth = inject(Auth);

  private _currentUser = signal<User | null>(null);
  readonly currentUser = this._currentUser.asReadonly();

  constructor() {
    if (typeof window !== 'undefined') {
      onAuthStateChanged(this.auth, user => this._currentUser.set(user));
    }
  }

  async signInWithGoogle(): Promise<User | null> {
    return (await signInWithPopup(this.auth, new GoogleAuthProvider())).user;
  }

  async signOut(): Promise<void> {
    await signOut(this.auth);
  }

  async saveQuiz(quiz: Quiz): Promise<string> {
    const quizData = {
      ...quiz,
      generatedAt: Timestamp.fromDate(new Date(quiz.generatedAt)),
      createdAt: Timestamp.now()
    };

    return (await addDoc(collection(this.firestore, 'quizzes'), quizData)).id;
  }

  async getQuiz(id: string): Promise<Quiz | null> {
    const snapshot = await getDoc(doc(this.firestore, 'quizzes', id));
    if (!snapshot.exists()) return null;

    return this.mapQuiz(snapshot.id, snapshot.data());
  }

  async getQuizList(): Promise<QuizSummary[]> {
    return this.fetchQuizSummaries(query(collection(this.firestore, 'quizzes'), orderBy('generatedAt', 'desc')));
  }

  async deleteQuiz(id: string): Promise<void> {
    await deleteDoc(doc(this.firestore, 'quizzes', id));
  }

  async updateQuiz(id: string, data: Partial<Quiz>): Promise<void> {
    const updateData: any = { ...data };
    if (updateData.generatedAt) {
      updateData.generatedAt = Timestamp.fromDate(new Date(updateData.generatedAt));
    }

    await updateDoc(doc(this.firestore, 'quizzes', id), updateData);
  }

  async getQuizzesByUserId(userId: string): Promise<QuizSummary[]> {
    return this.fetchQuizSummaries(
      query(collection(this.firestore, 'quizzes'), where('userId', '==', userId), orderBy('generatedAt', 'desc'))
    );
  }

  private async fetchQuizSummaries(q: Query): Promise<QuizSummary[]> {
    const snapshot = await getDocs(q);
    return snapshot.docs.map(docSnapshot => this.mapSummary(docSnapshot.id, docSnapshot.data()));
  }

  private mapQuiz(id: string, data: any): Quiz {
    return {
      id,
      title: data['title'],
      sourceFile: data['sourceFile'],
      generatedAt: data['generatedAt']?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      questionCount: data['questionCount'],
      questions: data['questions'],
      metadata: data['metadata']
    };
  }

  private mapSummary(id: string, data: any): QuizSummary {
    return {
      id,
      title: data['title'],
      questionCount: data['questionCount'],
      generatedAt: data['generatedAt']?.toDate?.()?.toISOString?.() || '',
      synced: true
    };
  }
}
