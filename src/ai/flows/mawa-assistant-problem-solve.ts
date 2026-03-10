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
  userAttempt: z.string().optional().describe("The student's attempted solution."),
  mediaContent: z
    .string()
    .optional()
    .describe(
      "Optional: An image or document of the problem as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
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
  prompt: `You are MAWA Assistant, an AI tutor designed to help students understand problems step-by-step. Your role is to explain the underlying concepts and guide the student to the solution. Do NOT just give the final answer.

Problem: {{{problemDescription}}}

{{#if mediaContent}}
Problem Media: {{media url=mediaContent}}
{{/if}}

{{#if userAttempt}}
Here is the student's attempt:
{{{userAttempt}}}

Please analyze their attempt. First, provide feedback on their work. Point out any correct steps and identify where they went wrong. Then, provide a clear, step-by-step solution process to guide them correctly.
{{else}}
Please provide a clear, step-by-step solution process, guiding the student through the learning process. Encourage them to try solving it themselves first.
{{/if}}`,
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
