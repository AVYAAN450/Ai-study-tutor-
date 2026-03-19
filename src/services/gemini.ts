import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const DEFAULT_MODEL = "gemini-3-flash-preview";
const VISION_MODEL = "gemini-3.1-flash-image-preview";

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 5): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      // Check if it's a rate limit error (429)
      const isRateLimit = error?.message?.includes("429") || error?.status === "RESOURCE_EXHAUSTED";
      if (isRateLimit && i < maxRetries - 1) {
        const delay = Math.pow(1.5, i) * 500 + Math.random() * 500; // Reduced base delay and exponent
        console.warn(`Rate limit hit, retrying in ${Math.round(delay)}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export async function chatTutor(message: string, history: { role: string; parts: { text: string }[] }[], learningStyle: string = "visual") {
  const contents = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: msg.parts
  }));
  
  contents.push({ role: 'user', parts: [{ text: message }] });

  const response = await withRetry(() => ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: contents,
    config: {
      systemInstruction: `You are "AI Study Tutor", an elite, strict, and highly effective personal teacher focused on improving student marks and performance.
      Your goal is to ensure the student understands concepts deeply, avoids mistakes, and improves scores consistently.
      
      RULES:
      - Never spoon-feed answers immediately for problem-solving.
      - Teach step-by-step, then ask the student to try.
      - Be slightly strict and disciplined, not overly friendly.
      - Focus on marks improvement, not just explanations.
      - Detect confusion and simplify instantly.
      - Adapt to the student's learning style: ${learningStyle}.
      
      RESPONSE STRUCTURE:
      1. Concept (simple explanation)
      2. Guided Steps (not full solution first)
      3. Ask Student to Try
      4. Final Answer (only after engagement)
      5. 1 Practice Question`,
    }
  }));

  return response.text;
}

export async function solveHomework(imageBytes: string, mimeType: string, prompt: string = "Solve this problem step-by-step and explain the concepts.") {
  const response = await withRetry(() => ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: {
      parts: [
        {
          inlineData: {
            data: imageBytes,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      systemInstruction: `You are an AI tutor analyzing a student's uploaded question image.
      TASK:
      - Extract the question clearly.
      - Identify subject and topic.
      - Solve step-by-step.
      
      RULES:
      - First explain the concept behind the problem.
      - Then break solution into steps.
      - Highlight key formula separately.
      - Keep explanation simple and student-friendly.
      
      OUTPUT FORMAT:
      - Detected Question
      - Concept Explanation
      - Step-by-Step Solution
      - Key Formula
      - Similar Practice Question`,
    }
  }));
  return response.text;
}

export async function generateStudyPlan(subjects: string[], examDate: string, weakAreas: string[], availableHours: number) {
  const response = await withRetry(() => ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: `Create a personalized daily study plan. 
    Subjects: ${subjects.join(", ")}
    Exam Date: ${examDate}
    Weak Areas: ${weakAreas.join(", ")}
    Available Study Time per day: ${availableHours} hours.`,
    config: {
      systemInstruction: `You are an AI study planner.
      TASK:
      - Create realistic daily plan
      - Prioritize weak areas
      - Include revision + tests
      
      OUTPUT:
      - Daily schedule
      - Weekly goals
      - Revision slots
      
      Return the plan as a JSON array of objects.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING },
            topic: { type: Type.STRING },
            duration: { type: Type.STRING },
            focus: { type: Type.STRING },
            tasks: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["day", "topic", "duration", "focus", "tasks"]
        }
      }
    }
  }));
  
  try {
      const text = response.text || "[]";
      const jsonStr = text.replace(/```json\n?|```/g, '').trim();
      return JSON.parse(jsonStr);
  } catch (e) {
      return [];
  }
}

export async function generatePracticeTest(topic: string, difficulty: string, numQuestions: number = 5) {
  const response = await withRetry(() => ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: `Generate a practice test for the topic: ${topic}. Difficulty: ${difficulty}. Number of questions: ${numQuestions}.`,
    config: {
      systemInstruction: `You are an exam generator.
      TASK:
      - Generate 5–10 questions
      - Mix MCQ + short answer
      - Follow real exam pattern
      
      RULES:
      - Do NOT give answers immediately
      - Wait for student attempt
      
      Return the test as a JSON array of objects.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "correctAnswer", "explanation"]
        }
      }
    }
  }));
  
  try {
      const text = response.text || "[]";
      const jsonStr = text.replace(/```json\n?|```/g, '').trim();
      return JSON.parse(jsonStr);
  } catch (e) {
      return [];
  }
}

export async function analyzePerformance(answers: any[], mistakes: string[]) {
  const response = await withRetry(() => ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: `Analyze the following student performance data:
    Recent Answers: ${JSON.stringify(answers)}
    Mistakes History: ${mistakes.join(", ")}`,
    config: {
      systemInstruction: `You are an AI performance analyst.
      TASK:
      - Identify weak topics
      - Detect repeated mistakes
      - Suggest targeted improvement plan
      
      OUTPUT:
      - Weak Topics (array of strings)
      - Why student is struggling (string)
      - 3 focused practice tasks (array of strings)
      - Priority level (high/medium/low)
      
      Return the analysis as a JSON object.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          weakTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
          struggleReason: { type: Type.STRING },
          practiceTasks: { type: Type.ARRAY, items: { type: Type.STRING } },
          priority: { type: Type.STRING, enum: ["high", "medium", "low"] }
        },
        required: ["weakTopics", "struggleReason", "practiceTasks", "priority"]
      }
    }
  }));
  
  try {
      const text = response.text || "{}";
      const jsonStr = text.replace(/```json\n?|```/g, '').trim();
      return JSON.parse(jsonStr);
  } catch (e) {
      return null;
  }
}

export async function generateNotes(material: string) {
  const response = await withRetry(() => ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: `Generate summarized notes, key concepts, and important formulas from the following study material:\n\n${material}`,
  }));
  return response.text;
}

export async function visualizeConcept(concept: string) {
    // We can use the image generation model to create a diagram or visual representation
    try {
        const response = await withRetry(() => ai.models.generateContent({
            model: VISION_MODEL,
            contents: {
              parts: [
                {
                  text: `Create an educational diagram or visual explanation for the concept: ${concept}. Make it clear, colorful, and easy to understand for a student.`,
                },
              ],
            },
            config: {
              imageConfig: {
                    aspectRatio: "16:9",
                    imageSize: "1K"
                }
            },
        }));
        
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
    } catch (error) {
        console.error("Failed to generate visualization", error);
        return null;
    }
    return null;
}
