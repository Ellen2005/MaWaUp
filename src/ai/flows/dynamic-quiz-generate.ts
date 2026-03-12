'use server';
/**
 * @fileOverview A Genkit flow for generating customized quizzes with various question types and exam simulation features.
 *
 * - dynamicQuizGenerate - A function that generates a quiz based on a topic, study material, and other configurations.
 * - DynamicQuizGenerateInput - The input type for the dynamicQuizGenerate function.
 * - DynamicQuizGenerateOutput - The return type for the dynamicQuizGenerate function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// Schemas for different question types
const MultipleChoiceQuestionSchema = z.object({
  type: z.literal('multiple-choice'),
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).min(4).max(4).describe('Exactly four multiple-choice options.'),
  correctAnswer: z.string().describe('The correct answer among the options.'),
  explanation: z.string().describe('A concise explanation for the correct answer.'),
});

const ShortAnswerQuestionSchema = z.object({
  type: z.literal('short-answer'),
  question: z.string().describe('The short-answer question.'),
  correctAnswer: z.string().describe('An example of a correct answer or key points to look for.'),
  explanation: z.string().describe('A concise explanation of the topic and what a good answer includes.'),
});

const EssayQuestionSchema = z.object({
  type: z.literal('essay'),
  question: z.string().describe('The essay prompt or question.'),
  explanation: z.string().describe('Guidance on what a good response should include, key points, and concepts to cover.'),
});

const FillInTheBlankQuestionSchema = z.object({
  type: z.literal('fill-in-the-blank'),
  question: z.string().describe("A statement with a missing word or phrase, denoted by '____'."),
  correctAnswer: z.string().describe('The word or phrase that correctly fills in the blank.'),
  explanation: z.string().describe('A concise explanation of the concept.'),
});

const CalculationQuestionSchema = z.object({
    type: z.literal('calculation'),
    question: z.string().describe('A problem that requires a numerical or mathematical answer.'),
    correctAnswer: z.string().describe('The precise numerical or formulaic answer.'),
    explanation: z.string().describe('A step-by-step breakdown of how to arrive at the correct answer.'),
});

const ReadingComprehensionQuestionSchema = z.object({
    type: z.literal('reading-comprehension'),
    context: z.string().describe('A passage of text that the question is based on.'),
    question: z.string().describe('A question about the provided context passage.'),
    correctAnswer: z.string().describe('The answer to the question, which can be found in or inferred from the context.'),
    explanation: z.string().describe('An explanation of why the answer is correct, often citing the relevant part of the passage.'),
});


// Union schema for any question type
const QuizQuestionSchema = z.union([
  MultipleChoiceQuestionSchema,
  ShortAnswerQuestionSchema,
  EssayQuestionSchema,
  FillInTheBlankQuestionSchema,
  CalculationQuestionSchema,
  ReadingComprehensionQuestionSchema,
]);

export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

const DynamicQuizGenerateInputSchema = z
  .object({
    topic: z.string().optional().describe('The main topic for the quiz.'),
    subTopic: z.string().optional().describe('An optional, more specific sub-topic to focus on.'),
    studyMaterial: z
      .string()
      .optional()
      .describe(
        "Uploaded study material as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
      ),
    numberOfQuestions: z
      .number()
      .int()
      .min(1)
      .max(20)
      .default(5)
      .describe('The number of questions to generate.'),
    difficulty: z
      .enum(['easy', 'medium', 'hard'])
      .default('medium')
      .describe('The difficulty level of the quiz questions.'),
    questionTypes: z
      .array(z.enum(['multiple-choice', 'short-answer', 'essay', 'fill-in-the-blank', 'calculation', 'reading-comprehension']))
      .min(1)
      .describe('The desired types of questions for the quiz.'),
     quizMode: z.enum(['quiz', 'exam-prep']).default('quiz').describe('The mode of the quiz, affecting timer and potentially strictness.')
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

export type DynamicQuizGenerateOutput = z.infer<typeof QuizQuestionSchema>[];


export async function dynamicQuizGenerate(
  input: DynamicQuizGenerateInput
): Promise<DynamicQuizGenerateOutput> {
  return dynamicQuizGenerateFlow(input);
}

const quizGeneratorPrompt = ai.definePrompt({
  name: 'quizGeneratorPrompt',
  input: { schema: DynamicQuizGenerateInputSchema },
  output: { schema: z.array(QuizQuestionSchema) },
  prompt: `You are an expert educator and quiz generator. Your task is to create a customized quiz based on the provided specifications.

**Quiz Specifications:**
- **Topic:** {{{topic}}}{{#if subTopic}} (Sub-topic: {{{subTopic}}}){{/if}}
- **Number of Questions:** {{numberOfQuestions}}
- **Difficulty:** {{difficulty}}
- **Question Types:** {{#each questionTypes}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- **Quiz Mode:** {{quizMode}}

{{#if studyMaterial}}
**Source Material:**
Use the following uploaded study material as the primary source for the quiz questions.
Study Material: {{media url=studyMaterial}}
{{else}}
Generate questions based on general knowledge of the specified topic.
{{/if}}

**Instructions:**
Generate a total of {{numberOfQuestions}} questions, mixing the requested types ({{#each questionTypes}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}).
For each question, adhere to the following structure based on its type:
- **multiple-choice:** Provide a clear question, exactly 4 distinct options, the correct answer, and a concise explanation.
- **short-answer:** Provide a question that requires a brief written response, a model correct answer, and an explanation.
- **essay:** Provide an open-ended prompt and detailed guidance on what a comprehensive answer should include.
- **fill-in-the-blank:** Provide a sentence with '____' as the placeholder for the blank, the correct answer, and an explanation.
- **calculation:** Provide a problem requiring a numerical answer, the correct answer, and a step-by-step explanation.
- **reading-comprehension:** Provide a context passage (a paragraph or two), a question about that passage, the correct answer, and an explanation referencing the passage.

Output the quiz as a JSON array of objects. Ensure the output is valid JSON and strictly follows the provided schema for each question type.`,
});

const dynamicQuizGenerateFlow = ai.defineFlow(
  {
    name: 'dynamicQuizGenerateFlow',
    inputSchema: DynamicQuizGenerateInputSchema,
    outputSchema: z.array(QuizQuestionSchema),
  },
  async (input) => {
    const { output } = await quizGeneratorPrompt(input);
    return output!;
  }
);
