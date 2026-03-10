'use server';
/**
 * @fileOverview This file implements a Genkit flow for the MAWA Assistant to help students solve problems.
 *
 * - mawaAssistantProblemSolve - A function that provides step-by-step solutions/explanations to student problems.
 * - MawaAssistantProblemSolveInput - The input type for the mawaAssistantProblemSolve function.
 * - MawaAssistantProblemSolveOutput - The return type for the mawaAssistantProblemSolve function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MawaAssistantProblemSolveInputSchema = z.object({
  problemDescription: z
    .string()
    .describe('The problem or question the student needs help with.'),
});
export type MawaAssistantProblemSolveInput = z.infer<
  typeof MawaAssistantProblemSolveInputSchema
>;

const MawaAssistantProblemSolveOutputSchema = z.object({
  explanation: z
    .string()
    .describe(
      'A step-by-step explanation or solution, guiding the student without directly providing the final answer.'
    ),
});
export type MawaAssistantProblemSolveOutput = z.infer<
  typeof MawaAssistantProblemSolveOutputSchema
>;

export async function mawaAssistantProblemSolve(
  input: MawaAssistantProblemSolveInput
): Promise<MawaAssistantProblemSolveOutput> {
  return mawaAssistantProblemSolveFlow(input);
}

const mawaAssistantProblemSolvePrompt = ai.definePrompt({
  name: 'mawaAssistantProblemSolvePrompt',
  input: { schema: MawaAssistantProblemSolveInputSchema },
  output: { schema: MawaAssistantProblemSolveOutputSchema },
  prompt: `You are MAWA Assistant, an AI tutor designed to help students understand problems step-by-step. When a student provides a problem or question, your role is to explain the underlying concepts, show a clear step-by-step solution process, and potentially suggest related exercises. Do NOT just give the final answer. Focus on guiding the student through the learning process. Your explanation should be clear, concise, and structured in a way that promotes understanding and learning.

Problem: {{{problemDescription}}}`,
});

const mawaAssistantProblemSolveFlow = ai.defineFlow(
  {
    name: 'mawaAssistantProblemSolveFlow',
    inputSchema: MawaAssistantProblemSolveInputSchema,
    outputSchema: MawaAssistantProblemSolveOutputSchema,
  },
  async (input) => {
    const { output } = await mawaAssistantProblemSolvePrompt(input);
    return output!;
  }
);
