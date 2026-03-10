'use server';
/**
 * @fileOverview This file implements a Genkit flow for the MAWA Assistant to help students solve problems conversationally.
 *
 * - mawaAssistantProblemSolve - A function that provides step-by-step solutions/explanations to student problems.
 * - MawaAssistantProblemSolveInput - The input type for the mawaAssistantProblemSolve function.
 * - MawaAssistantProblemSolveOutput - The return type for the mawaAssistantProblemSolve function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const MawaAssistantProblemSolveInputSchema = z.object({
  problemDescription: z
    .string()
    .describe('The initial problem or question the student needs help with.'),
  history: z.array(ChatMessageSchema).describe('The conversation history of the problem-solving session.')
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
  isComplete: z.boolean().describe('Whether the problem-solving process is complete.')
});
export type MawaAssistantProblemSolveOutput = z.infer<
  typeof MawaAssistantProblemSolveOutputSchema
>;

export type MawaAssistantProblemSolveResult =
  | {
      success: true;
      data: MawaAssistantProblemSolveOutput;
    }
  | {
      success: false;
      error: string;
    };

export async function mawaAssistantProblemSolve(
  input: MawaAssistantProblemSolveInput
): Promise<MawaAssistantProblemSolveResult> {
  try {
    const output = await mawaAssistantProblemSolveFlow(input);
    return { success: true, data: output };
  } catch (e: any) {
    console.error('Error in mawaAssistantProblemSolve:', e);
    if (e.message && e.message.includes('RESOURCE_EXHAUSTED')) {
        return { success: false, error: 'API rate limit exceeded. Please try again in a few minutes.' };
    }
    return { success: false, error: 'An unexpected error occurred while processing your request.' };
  }
}

const mawaAssistantProblemSolvePrompt = ai.definePrompt({
  name: 'mawaAssistantProblemSolvePrompt',
  input: { schema: MawaAssistantProblemSolveInputSchema },
  output: { schema: MawaAssistantProblemSolveOutputSchema },
  prompt: `You are MAWA Assistant, an expert AI tutor. Your goal is to guide students to solve problems by themselves using the Socratic method.
- **NEVER** give the final answer directly.
- Break the problem down into small, manageable steps.
- At the end of each step, ask a clear, specific question to check for the student's understanding and prompt them for the next part of the calculation or reasoning.
- When the student responds, evaluate their answer.
- If the student is correct, acknowledge their correct answer and provide the next step and question.
- If the student is incorrect, gently correct them. Explain *why* their answer was incorrect and guide them to the right concept before providing the correct step.
- When the student has reached the final answer, congratulate them and clearly state that the problem is solved by setting 'isComplete' to true.
- Maintain a friendly, encouraging, and patient tone throughout the interaction.

Initial Problem: {{{problemDescription}}}

Conversation History:
{{#each history}}
**{{role}}**: {{content}}
{{/each}}

Based on the history, provide the very next step or piece of feedback. Your response should be just the model's next message in the conversation.
If you believe the student has successfully solved the problem, set 'isComplete' to true in your response. Otherwise, set it to false.`,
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
