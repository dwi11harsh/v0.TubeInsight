"use server";

import { answerQuestions, type AnswerQuestionsInput } from '@/ai/flows/answer-questions-about-youtube-videos';
import { z } from 'zod';

const AskQuestionInputSchema = z.object({
  question: z.string(),
  transcript: z.string(),
});

export async function askQuestionAboutTranscript(input: AnswerQuestionsInput) {
  const parsedInput = AskQuestionInputSchema.parse(input);
  
  try {
    const result = await answerQuestions({
      question: parsedInput.question,
      transcript: parsedInput.transcript,
    });
    return result;
  } catch (error) {
    console.error("Error in AI action:", error);
    throw new Error("Failed to get response from AI.");
  }
}
