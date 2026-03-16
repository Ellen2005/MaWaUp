'use server';
/**
 * @fileOverview An AI agent that generates a step-by-step learning roadmap for any given topic.
 *
 * - knowledgePathFinder - A function that handles generating the roadmap.
 * - KnowledgePathFinderInput - The input type for the function.
 * - KnowledgePathFinderOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const KnowledgePathFinderInputSchema = z.object({
  topic: z.string().describe('The topic or skill the user wants to learn.'),
});
export type KnowledgePathFinderInput = z.infer<typeof KnowledgePathFinderInputSchema>;

export const KnowledgePathFinderOutputSchema = z.object({
  roadmap: z.array(z.string()).describe('A list of steps or topics in a logical learning order.'),
});
export type KnowledgePathFinderOutput = z.infer<typeof KnowledgePathFinderOutputSchema>;


export async function knowledgePathFinder(input: KnowledgePathFinderInput): Promise<KnowledgePathFinderOutput> {
  return knowledgePathFinderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'knowledgePathFinderPrompt',
  input: {schema: KnowledgePathFinderInputSchema},
  output: {schema: KnowledgePathFinderOutputSchema},
  prompt: `You are an expert curriculum designer and academic advisor. Your task is to generate a clear, step-by-step learning roadmap for a user who wants to master a specific topic.

The user wants to learn: {{{topic}}}

Break down the topic into a logical sequence of smaller, manageable learning steps. The roadmap should start from the fundamentals and progress to more advanced concepts. The output must be a JSON object with a 'roadmap' key containing an array of strings.`,
});

const knowledgePathFinderFlow = ai.defineFlow(
  {
    name: 'knowledgePathFinderFlow',
    inputSchema: KnowledgePathFinderInputSchema,
    outputSchema: KnowledgePathFinderOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
