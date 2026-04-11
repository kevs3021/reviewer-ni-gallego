const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

const config = functions.config();
const aiConfig = config.ai || {};

const QuizOutputSchema = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string', enum: ['multiple-choice'] },
          question: { type: 'string' },
          options: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', pattern: '^[A-D]$' },
                text: { type: 'string' }
              },
              required: ['id', 'text']
            },
            minItems: 4,
            maxItems: 4
          },
          correctAnswer: { type: 'string', pattern: '^[A-D]$' },
          explanation: { type: 'string' }
        },
        required: ['id', 'type', 'question', 'options', 'correctAnswer']
      }
    }
  },
  required: ['questions']
};

function buildPrompt(text, questionCount) {
  return `You are an educational quiz generator. Based on the following content from a lesson, generate ${questionCount} multiple choice questions.

Requirements:
- Each question must have exactly 4 options (A, B, C, D)
- Only one correct answer per question
- Questions should test understanding, not just recall
- Include a brief explanation for the correct answer
- Output ONLY valid JSON in the specified format

Content:
${text.substring(0, 8000)}

Output JSON format:
{
  "questions": [
    {
      "id": "uuid",
      "type": "multiple-choice",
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

function validateQuizResponse(data) {
  if (!data.questions || !Array.isArray(data.questions)) {
    throw new Error('Invalid response format: missing questions array');
  }
  
  for (const q of data.questions) {
    if (!q.id || !q.question || !q.options || !q.correctAnswer) {
      throw new Error('Invalid question format: missing required fields');
    }
    if (q.options.length !== 4) {
      throw new Error('Each question must have exactly 4 options');
    }
  }
  
  return data;
}

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

async function callAI(prompt, apiKey, baseUrl, model) {
  const url = `${baseUrl}/chat/completions`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: 'system', content: 'You are an educational quiz generator. Output ONLY valid JSON.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 4000
    })
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI API error: ${response.status} - ${errorText}`);
  }
  
  const responseData = await response.json();
  const content = responseData.choices?.[0]?.message?.content;
  
  if (!content) {
    throw new Error('Empty response from AI');
  }
  
  const cleanedContent = content.replace(/```json\n?/g, '').replace(/```\n?$/g, '').trim();
  return JSON.parse(cleanedContent);
}

exports.generateQuiz = functions.https.onCall(async (data, context) => {
  try {
    const { text, questionCount } = data;
    
    if (!text || !questionCount) {
      throw new Error('Missing required fields: text and questionCount');
    }
    
    const prompt = buildPrompt(text, questionCount);
    
    const apiKey = aiConfig.api_key || process.env.OPENAI_API_KEY;
    const baseUrl = aiConfig.base_url || process.env.AI_BASE_URL || 'https://api.openai.com/v1';
    const model = aiConfig.model || process.env.AI_MODEL || 'gpt-3.5-turbo';
    
    let quizData;
    
    if (apiKey && apiKey.startsWith('sk-')) {
      quizData = await callAI(prompt, apiKey, baseUrl, model);
    } else {
      quizData = {
        questions: []
      };
      
      const sampleQuestions = [
        { question: 'What is the capital of France?', options: [{id:'A',text:'London'},{id:'B',text:'Paris'},{id:'C',text:'Berlin'},{id:'D',text:'Madrid'}], correctAnswer: 'B', explanation: 'Paris is the capital of France.' },
        { question: 'What is 2 + 2?', options: [{id:'A',text:'3'},{id:'B',text:'4'},{id:'C',text:'5'},{id:'D',text:'6'}], correctAnswer: 'B', explanation: '2 + 2 = 4' },
        { question: 'Which planet is known as the Red Planet?', options: [{id:'A',text:'Venus'},{id:'B',text:'Mars'},{id:'C',text:'Jupiter'},{id:'D',text:'Saturn'}], correctAnswer: 'B', explanation: 'Mars appears red due to iron oxide on its surface.' },
        { question: 'What is the largest ocean?', options: [{id:'A',text:'Atlantic'},{id:'B',text:'Indian'},{id:'C',text:'Arctic'},{id:'D',text:'Pacific'}], correctAnswer: 'D', explanation: 'The Pacific Ocean is the largest.' },
        { question: 'Who wrote Romeo and Juliet?', options: [{id:'A',text:'Dickens'},{id:'B',text:'Shakespeare'},{id:'C',text:'Austen'},{id:'D',text:'Twain'}], correctAnswer: 'B', explanation: 'Shakespeare wrote Romeo and Juliet.' }
      ];
      
      for (let i = 0; i < Math.min(questionCount, sampleQuestions.length); i++) {
        quizData.questions.push({
          id: generateUUID(),
          type: 'multiple-choice',
          question: sampleQuestions[i].question,
          options: sampleQuestions[i].options,
          correctAnswer: sampleQuestions[i].correctAnswer,
          explanation: sampleQuestions[i].explanation
        });
      }
      
      if (questionCount > sampleQuestions.length) {
        for (let i = sampleQuestions.length; i < questionCount; i++) {
          quizData.questions.push({
            id: generateUUID(),
            type: 'multiple-choice',
            question: `Sample question ${i + 1}?`,
            options: [
              { id: 'A', text: 'Option A' },
              { id: 'B', text: 'Option B' },
              { id: 'C', text: 'Option C' },
              { id: 'D', text: 'Option D' }
            ],
            correctAnswer: 'A',
            explanation: 'This is a sample question.'
          });
        }
      }
    }
    
    const validatedQuiz = validateQuizResponse(quizData);
    
    return {
      success: true,
      quiz: validatedQuiz
    };
    
  } catch (error) {
    console.error('Quiz generation error:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate quiz'
    };
  }
});

exports.validateQuiz = functions.https.onCall(async (data, context) => {
  try {
    validateQuizResponse(data);
    return { valid: true };
  } catch (error) {
    return { valid: false, error: error.message };
  }
});