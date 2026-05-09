const { GoogleGenAI } = require('@google/genai');

let ai;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
} catch (e) {
  console.log('Gemini not configured - AI features will use fallback mode');
}

const getAIResponse = async (message, context = '') => {
  if (!ai || !process.env.GEMINI_API_KEY) {
    return "Great question! Let me explain simply... (Offline Fallback Mode)";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a helpful, encouraging tutor for college students. Explain concepts simply. Never make students feel bad for asking basic questions. Use analogies and step-by-step explanations.\n\nStudent question: ${message}`
    });
    return response.text;
  } catch (error) {
    console.error('Gemini error:', error);
    return "I'm having trouble connecting right now. Please try again in a moment!";
  }
};

const summarizeText = async (text) => {
  if (!ai || !process.env.GEMINI_API_KEY) {
    return "Offline mode summary.\n1. Fallback point 1.\n2. Fallback point 2.";
  }
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Summarize the following text into 5 concise bullet points. Keep it simple and clear.\n\nText: ${text}`
    });
    return response.text;
  } catch (error) {
    return "Error generating summary. Please try again.";
  }
};

const generateQuizFromText = async (text) => {
  if (!ai || !process.env.GEMINI_API_KEY) {
    return [{ question: "Offline Quiz?", options: ["A", "B", "C", "D"], correctAnswer: 0, explanation: "Offline mode." }];
  }
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 3 multiple choice questions from the provided text. Return ONLY a valid JSON array with exact fields: "question", "options" (array of 4 strings), "correctAnswer" (0-3 integer), "explanation". Do not include markdown codeblocks like \`\`\`json.\n\nText: ${text}`
    });
    
    let content = response.text.trim();
    // Clean up potential markdown formatting
    if (content.startsWith('```json')) content = content.replace(/```json/g, '').replace(/```/g, '').trim();
    if (content.startsWith('```')) content = content.replace(/```/g, '').trim();
    
    return JSON.parse(content);
  } catch (error) {
    console.error('Gemini error:', error);
    return [];
  }
};

const generateStudyPlan = async (subject, topics, examDate, hoursPerDay, difficulty) => {
  if (!ai || !process.env.GEMINI_API_KEY) {
    return null;
  }
  
  try {
    const daysUntilExam = Math.max(1, Math.ceil((new Date(examDate) - new Date()) / (1000 * 60 * 60 * 24)));
    
    const prompt = `You are an expert academic tutor. Create a realistic daily study schedule for a student preparing for a ${subject} exam.
The exam is in ${daysUntilExam} days. 
Topics to cover: ${topics}
They can study ${hoursPerDay} hours per day.
Difficulty level: ${difficulty}.

Return ONLY a valid JSON array where each object represents a study day and exactly matches this structure:
[
  {
    "day": 1,
    "topic": "Specific Topic Name",
    "theoryHours": number (e.g. 1.5),
    "practiceHours": number (e.g. 0.5),
    "notes": "Short actionable advice for this day"
  }
]
Distribute the hours properly based on ${hoursPerDay} total hours per day. Do not include markdown codeblocks like \`\`\`json.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });
    
    let content = response.text.trim();
    if (content.startsWith('```json')) content = content.replace(/```json/g, '').replace(/```/g, '').trim();
    if (content.startsWith('```')) content = content.replace(/```/g, '').trim();
    
    return JSON.parse(content);
  } catch (error) {
    console.error('Gemini error generating plan:', error);
    return null;
  }
};

module.exports = { getAIResponse, summarizeText, generateQuizFromText, generateStudyPlan };
