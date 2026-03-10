'use server';
/**
 * @fileOverview A Genkit flow for generating customized quizzes.
 *
 * - dynamicQuizGenerate - A function that generates a quiz based on a topic or provided study material.
 * - DynamicQuizGenerateInput - The input type for the dynamicQuizGenerate function.
 * - DynamicQuizGenerateOutput - The return type for the dynamicQuizGenerate function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).min(4).max(4).describe('Exactly four multiple-choice options.'),
  correctAnswer: z.string().describe('The correct answer among the options.'),
  explanation: z.string().describe('A concise explanation for the correct answer.'),
});

const DynamicQuizGenerateInputSchema = z
  .object({
    topic: z.string().optional().describe('The specific topic for the quiz.'),
    studyMaterial: z
      .string()
      .optional()
      .describe(
        "Study material (e.g., document content) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
      ),
    numberOfQuestions: z
      .number()
      .int()
      .min(1)
      .max(20)
      .default(5)
      .optional()
      .describe('The number of questions to generate for the quiz (1-20).'),
    difficulty: z
      .enum(['easy', 'medium', 'hard'])
      .default('medium')
      .optional()
      .describe('The difficulty level of the quiz questions.'),
  })
  .superRefine((data, ctx) => {
    if (!data.topic && !data.studyMaterial) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Either topic or studyMaterial must be provided.',
      });
    }
  });

export type DynamicQuizGenerateInput = z.infer<typeof DynamicQuizGenerateInputSchema>;

const DynamicQuizGenerateOutputSchema = z
  .array(QuizQuestionSchema)
  .describe('An array of quiz questions generated.');

export type DynamicQuizGenerateOutput = z.infer<typeof DynamicQuizGenerateOutputSchema>;

export async function dynamicQuizGenerate(
  input: DynamicQuizGenerateInput
): Promise<DynamicQuizGenerateOutput> {
  return dynamicQuizGenerateFlow(input);
}

const quizGeneratorPrompt = ai.definePrompt({
  name: 'quizGeneratorPrompt',
  input: { schema: DynamicQuizGenerateInputSchema },
  output: { schema: DynamicQuizGenerateOutputSchema },
  prompt: `You are an expert educator and quiz generator. Your task is to create a multiple-choice quiz based on the provided information.

{{#if studyMaterial}}
Use the following study material as the primary source for the quiz questions. If the material is in a document format (e.g., PDF, DOCX), extract key information from it.
Study Material: {{media url=studyMaterial}}
{{else}}
Generate questions based on the topic: "{{{topic}}}"
{{/if}}

The quiz should have {{numberOfQuestions}} questions.
The difficulty level of the questions should be {{difficulty}}.

Each question should have:
- A clear question statement.
- Exactly 4 distinct multiple-choice options (A, B, C, D).
- One correct answer among the options.
- A concise explanation for the correct answer.

Output the quiz as a JSON array of objects, where each object represents a question. Ensure the output is valid JSON and strictly follows the schema provided.`,
});

const dynamicQuizGenerateFlow = ai.defineFlow(
  {
    name: 'dynamicQuizGenerateFlow',
    inputSchema: DynamicQuizGenerateInputSchema,
    outputSchema: DynamicQuizGenerateOutputSchema,
  },
  async (input) => {
    const { output } = await quizGeneratorPrompt(input);
    return output!;
  }
);
