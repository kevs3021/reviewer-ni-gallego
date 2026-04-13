import { inject, Injectable, signal } from '@angular/core';
import { Quiz, QuizDifficulty, QuizQuestionType, ReviewerContent } from '../models/quiz.model';
import { environment } from '../../../environments/environment';

export type ReviewerDetailLevel = 'minimal' | 'detailed';
const DEFAULT_QUESTION_TYPES: QuizQuestionType[] = ['multiple-choice'];

@Injectable({
  providedIn: 'root'
})
export class AIService {
  private _isGenerating = signal(false);
  readonly isGenerating = this._isGenerating.asReadonly();

  private _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();

  private readonly DEFAULT_QUIZ_DIFFICULTY: QuizDifficulty = 'hard';

  async generateQuiz(text: string, questionCount: number, questionTypes: QuizQuestionType[] = DEFAULT_QUESTION_TYPES, difficulty: QuizDifficulty = this.DEFAULT_QUIZ_DIFFICULTY): Promise<Quiz> {
    return this.run('Failed to generate quiz', async () =>
      this.parseQuiz(
        await this.requestJson(
          'You are an educational quiz generator. Output ONLY valid JSON.',
          this.buildQuizPrompt(text, questionCount, questionTypes, false, difficulty)
        ),
        false,
        difficulty
      )
    );
  }

  async generateQuizWithRetry(text: string, questionCount: number, questionTypes: QuizQuestionType[] = DEFAULT_QUESTION_TYPES, difficulty: QuizDifficulty = this.DEFAULT_QUIZ_DIFFICULTY, maxRetries = 2): Promise<Quiz> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await this.generateQuiz(text, questionCount, questionTypes, difficulty);
      } catch (error: any) {
        lastError = error;
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
        }
      }
    }

    throw lastError || new Error('Failed to generate quiz after retries');
  }

  async generateReviewer(text: string, detailLevel: ReviewerDetailLevel): Promise<ReviewerContent> {
    return this.run('Failed to generate reviewer', async () =>
      this.parseReviewer(
        await this.requestJson(
          'You are an educational content summarizer. Output ONLY valid JSON.',
          this.buildReviewerPrompt(text, detailLevel, false)
        ),
        false
      )
    );
  }

  async generateQuizWithTitle(text: string, questionCount: number, questionTypes: QuizQuestionType[] = DEFAULT_QUESTION_TYPES, difficulty: QuizDifficulty = this.DEFAULT_QUIZ_DIFFICULTY): Promise<Quiz> {
    return this.run('Failed to generate quiz', async () =>
      this.parseQuiz(
        await this.requestJson(
          'You are an educational quiz generator. Output ONLY valid JSON.',
          this.buildQuizPrompt(text, questionCount, questionTypes, true, difficulty)
        ),
        true,
        difficulty
      )
    );
  }

  async generateReviewerWithTitle(text: string, detailLevel: ReviewerDetailLevel): Promise<ReviewerContent> {
    return this.run('Failed to generate reviewer', async () =>
      this.parseReviewer(
        await this.requestJson(
          'You are an educational content summarizer. Output ONLY valid JSON.',
          this.buildReviewerPrompt(text, detailLevel, true)
        ),
        true
      )
    );
  }

  private async run<T>(fallbackMessage: string, task: () => Promise<T>): Promise<T> {
    this._isGenerating.set(true);
    this._error.set(null);

    try {
      return await task();
    } catch (error: any) {
      this._error.set(error?.message || fallbackMessage);
      throw error;
    } finally {
      this._isGenerating.set(false);
    }
  }

  private async requestJson(systemPrompt: string, userPrompt: string): Promise<any> {
    const { apiKey, baseUrl, model } = this.getConfig();

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 4000
      })
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.status} - ${await response.text()}`);
    }

    const responseJson = await response.json();
    const content = responseJson?.choices?.[0]?.message?.content
      || responseJson?.choices?.[0]?.content
      || responseJson?.choices?.[0]?.text;

    if (!content) {
      throw new Error('Empty response from AI');
    }

    return JSON.parse(this.cleanJson(content));
  }

  private getConfig() {
    const apiKey = environment.ai?.apiKey;
    if (!apiKey || apiKey === 'YOUR_API_KEY') {
      throw new Error('AI API key not configured');
    }

    return {
      apiKey,
      baseUrl: environment.ai?.baseUrl || 'https://api.openai.com/v1',
      model: environment.ai?.model || 'gpt-3.5-turbo'
    };
  }

  private cleanJson(content: string): string {
    let cleaned = content.replace(/```json\n?/gi, '').replace(/```/g, '').trim();

    const firstCurly = cleaned.indexOf('{');
    const lastCurly = cleaned.lastIndexOf('}');
    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');

    if (firstCurly !== -1 && lastCurly !== -1 && lastCurly > firstCurly) {
      cleaned = cleaned.slice(firstCurly, lastCurly + 1);
    } else if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
      cleaned = cleaned.slice(firstBracket, lastBracket + 1);
    }

    return cleaned.trim();
  }

  private buildQuizPrompt(text: string, questionCount: number, questionTypes: QuizQuestionType[], withTitle: boolean, difficulty: QuizDifficulty): string {
    const allowedTypes = this.normalizeQuestionTypes(questionTypes);
    const typeGuidance = this.buildQuestionTypeGuidance(allowedTypes, difficulty);
    const difficultyGuidance = this.getDifficultyGuidance(difficulty);
    const titleInstructions = withTitle ? '- First determine a suitable title for this quiz based on the content (max 50 characters)\n' : '';
    const titleBlock = withTitle ? '  "title": "Quiz title based on content",\n' : '';

    return `You are an educational quiz generator. Based on the following content from ${withTitle ? 'lessons' : 'a lesson'}, generate ${questionCount} questions.

Requirements:
${titleInstructions}- Use only these question types: ${allowedTypes.join(', ')}
- Mix the question types in a random order
- ${difficultyGuidance}
- ${typeGuidance}
- Include a brief explanation for the correct answer
- Output ONLY valid JSON in the specified format
- ${withTitle ? 'If a question is multiple-choice, use exactly 4 options (A, B, C, D)' : 'Questions should follow the required question format for each type'}

Content:
${text.substring(0, 8000)}

Output JSON format:
{
${titleBlock}  "questions": [
    {
      "id": "uuid",
      "type": "multiple-choice | true-false | identification",
      "question": "question text",
      "options": [
        {"id": "A", "text": "option A"},
        {"id": "B", "text": "option B"},
        {"id": "C", "text": "option C"},
        {"id": "D", "text": "option D"}
      ],
      "correctAnswer": "A",
      "explanation": "brief explanation"
    }
  ]
}`;
  }

  private buildReviewerPrompt(text: string, detailLevel: ReviewerDetailLevel, withTitle: boolean): string {
    const guidance = detailLevel === 'detailed'
      ? `- Extract as many key points as the content truly contains, up to 30 when the material is dense
- Each key point must be a distinct lesson concept, slide heading, subtopic, definition, process, example, or teaching objective
- Use the exact lesson wording when possible, but adapt freely to any school subject such as history, biology, chemistry, physics, mathematics, geography, literature, language arts, or social studies
- Treat the description as the explanation of that exact concept, not a generic summary
- For each key point, include 2 to 3 subPoints that break the idea into smaller study notes
- Make the summaries richer and more explanatory`
      : `- Extract as many key points as the content truly contains, up to 30 when the material is dense
- Each key point must be a distinct lesson concept, slide heading, subtopic, definition, process, example, or teaching objective
- Use the exact lesson wording when possible, but adapt freely to any school subject such as history, biology, chemistry, physics, mathematics, geography, literature, language arts, or social studies
- Treat the description as the explanation of that exact concept, not a generic summary
- Keep the summaries concise and focused on the most important ideas`;

    return `You are an educational content summarizer. Based on the following lesson material, create a comprehensive reviewer document.

Requirements:
${withTitle ? '- First determine a suitable title for this reviewer based on the content (max 50 characters)\n' : ''}- Provide a brief introduction (2-3 sentences)
- Treat the middle section as Context: a sequence of lesson key points
${guidance}
- For each key point, provide:
  - Title: the lesson heading or concept name, such as a chapter title, topic name, definition, event, process, skill, or principle
  - Keywords: one short phrase that captures the core meaning of the key point, preferably taken from the lesson wording or explanation; this is the phrase that should appear bold in the exported reviewer
  - Keywords should work for any subject, including history, biology, chemistry, physics, geography, mathematics, literature, or language lessons
  - Summary: 1-2 concise sentences explaining the concept and why it matters
  - Sub-points: short supporting bullets when helpful, especially for detailed mode
- Do not merge separate lesson concepts into one key point
- Do not turn key points into vague labels like overview, notes, or summary
- Do not limit the number of key points artificially; include every meaningful concept the lesson material contains, up to 30 when needed
- Provide a brief conclusion (2-3 sentences)
- Output ONLY valid JSON in the specified format

Content:
${text.substring(0, 8000)}

Output JSON format:
{
${withTitle ? '  "title": "Reviewer title based on content",\n' : ''}  "introduction": "Brief introduction paragraph",
  "keyPoints": [
    {
      "id": "uuid",
      "title": "Key point title",
      "keywords": ["keyword1", "keyword2", "keyword3"],
      "content": "Summarized content for this key point",
      "subPoints": ["Optional supporting point 1", "Optional supporting point 2"]
    }
  ],
  "conclusion": "Brief conclusion paragraph"
}`;
  }

  private parseQuiz(data: any, withTitle: boolean, difficulty: QuizDifficulty = this.DEFAULT_QUIZ_DIFFICULTY): Quiz {
    if (!Array.isArray(data.questions) || (withTitle && !data.title)) {
      throw new Error(`Invalid response format: missing ${withTitle ? 'title or ' : ''}questions`);
    }

    this.validateQuestions(data.questions);
    const questions = this.shuffleArray(data.questions).map(question => this.mapQuestion(question));

    return {
      id: crypto.randomUUID(),
      title: data.title || 'Generated Quiz',
      sourceFile: {
        name: withTitle ? 'Uploaded Files' : 'Uploaded File',
        type: withTitle ? 'multiple' : 'document',
        size: 0
      },
      generatedAt: new Date().toISOString(),
      questionCount: questions.length,
      questions,
      metadata: {
        difficulty,
        subject: 'General',
        estimatedTime: Math.ceil(questions.length * 0.5)
      }
    };
  }

  private parseReviewer(data: any, withTitle: boolean): ReviewerContent {
    if (!Array.isArray(data.keyPoints) || !data.introduction || !data.conclusion || (withTitle && !data.title)) {
      throw new Error(`Invalid response format: missing ${withTitle ? 'title, ' : ''}introduction, keyPoints, or conclusion`);
    }

    data.keyPoints.forEach((keyPoint: any) => {
      if ((!keyPoint.title && !keyPoint.keywords) || !keyPoint.content) {
        throw new Error('Invalid keyPoint format');
      }
      if (keyPoint.keywords && (!Array.isArray(keyPoint.keywords) || keyPoint.keywords.length > 5)) {
        throw new Error('Keywords must be an array with maximum 5 items');
      }
    });

    return {
      id: crypto.randomUUID(),
      title: data.title || 'Generated Reviewer',
      sourceFile: {
        name: withTitle ? 'Uploaded Files' : 'Uploaded File',
        type: withTitle ? 'multiple' : 'document',
        size: 0
      },
      generatedAt: new Date().toISOString(),
      introduction: data.introduction,
      conclusion: data.conclusion,
      keyPoints: data.keyPoints.map((keyPoint: any) => ({
        id: keyPoint.id || crypto.randomUUID(),
        title: typeof keyPoint.title === 'string' && keyPoint.title.trim() ? keyPoint.title.trim() : (keyPoint.keywords?.[0] || 'Key point'),
        keywords: Array.isArray(keyPoint.keywords) ? keyPoint.keywords.filter((keyword: any) => typeof keyword === 'string' && keyword.trim()) : [],
        content: keyPoint.content,
        subPoints: Array.isArray(keyPoint.subPoints) ? keyPoint.subPoints.filter((subPoint: any) => typeof subPoint === 'string' && subPoint.trim()) : undefined
      }))
    };
  }

  private validateQuestions(questions: any[]) {
    for (const question of questions) {
      if (!question.id || !question.question || typeof question.correctAnswer === 'undefined') {
        throw new Error('Invalid question format');
      }

      if (!this.isAllowedQuestionType(question.type)) {
        throw new Error(`Invalid question type: ${question.type}`);
      }

      const options = Array.isArray(question.options) ? question.options : [];
      if (question.type === 'multiple-choice' && options.length !== 4) {
        throw new Error('Multiple-choice questions must have exactly 4 options');
      }
      if (question.type === 'true-false' && options.length !== 2 && options.length !== 4) {
        throw new Error('True-false questions must have either 2 or 4 options');
      }
      if (question.type === 'identification' && options.length > 0) {
        throw new Error('Identification questions must not include options');
      }
    }
  }

  private mapQuestion(question: any) {
    return {
      id: question.id || crypto.randomUUID(),
      type: question.type as QuizQuestionType,
      question: question.question,
      options: Array.isArray(question.options)
        ? question.options.map((option: any) => ({ id: option.id, text: option.text }))
        : [],
      correctAnswer: question.correctAnswer,
      explanation: question.explanation
    };
  }

  private buildQuestionTypeGuidance(questionTypes: QuizQuestionType[], difficulty: QuizDifficulty): string {
    return questionTypes.map(type => {
      if (type === 'multiple-choice') {
        return 'multiple-choice: exactly 4 options and 1 correct answer';
      }
      if (type === 'true-false') {
        return difficulty === 'hard'
          ? 'true-false: present two statements and use exactly 4 answer options: A is correct and B is wrong, B is correct and A is wrong, Neither are correct, Both are correct'
          : 'true-false: exactly 2 options, True and False';
      }
      return 'identification: no options, exact short answer';
    }).join('; ');
  }

  private getDifficultyGuidance(difficulty: QuizDifficulty): string {
    if (difficulty === 'easy') {
      return 'Easy mode: use simple questions with near-verbatim or lightly paraphrased wording from the source content. Avoid trick phrasing and keep the answer directly supported by the text.';
    }

    return 'Hard mode: use more paraphrased or conceptually challenging questions that may require deeper understanding or inference from the source content.';
  }

  private normalizeQuestionTypes(questionTypes: QuizQuestionType[]): QuizQuestionType[] {
    const filtered = (questionTypes || []).filter(type => this.isAllowedQuestionType(type));
    const unique = Array.from(new Set(filtered));
    return unique.length > 0 ? unique : DEFAULT_QUESTION_TYPES;
  }

  private isAllowedQuestionType(type: any): type is QuizQuestionType {
    return type === 'multiple-choice' || type === 'true-false' || type === 'identification';
  }

  private shuffleArray<T>(items: T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
}
