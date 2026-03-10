'use server';
/**
 * @fileOverview This file implements an AI flow to search and recommend educational resources from a simulated community library.
 *
 * - aiResourceFinderSearch - A function that handles the resource search process.
 * - AiResourceFinderSearchInput - The input type for the aiResourceFinderSearch function.
 * - AiResourceFinderSearchOutput - The return type for the aiResourceFinderSearch function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiResourceFinderSearchInputSchema = z.object({
  query: z
    .string()
    .describe('A natural language question or topic for which to find resources.'),
});
export type AiResourceFinderSearchInput = z.infer<
  typeof AiResourceFinderSearchInputSchema
>;

const ResourceSchema = z.object({
  title: z.string().describe('The title of the recommended resource.'),
  description: z
    .string()
    .describe('A brief summary or description of the resource.'),
  type: z
    .enum(['Book', 'Article', 'Video Lecture', 'Flashcards', 'Quiz', 'Tool', 'Document', 'Blog', 'Course Link'])
    .describe('The type of educational material.'),
  link: z.string().url().describe('A hypothetical URL or identifier for the resource.'),
  subject: z.string().describe('The academic subject the resource belongs to.'),
  difficulty: z
    .enum(['Beginner', 'Intermediate', 'Advanced', 'All'])
    .describe('The difficulty level of the resource.'),
});

const AiResourceFinderSearchOutputSchema = z.object({
  resources: z
    .array(ResourceSchema)
    .describe('A list of recommended educational resources.'),
});
export type AiResourceFinderSearchOutput = z.infer<
  typeof AiResourceFinderSearchOutputSchema
>;

export type AiResourceFinderSearchResult =
  | {
      success: true;
      data: AiResourceFinderSearchOutput;
    }
  | {
      success: false;
      error: string;
    };


export async function aiResourceFinderSearch(
  input: AiResourceFinderSearchInput
): Promise<AiResourceFinderSearchResult> {
    try {
        const output = await aiResourceFinderSearchFlow(input);
        return { success: true, data: output };
    } catch (e: any) {
        console.error('Error in aiResourceFinderSearch:', e);
        if (e.message && e.message.includes('RESOURCE_EXHAUSTED')) {
            return { success: false, error: 'API rate limit exceeded. Please try again in a few minutes.' };
        }
        return { success: false, error: 'An unexpected error occurred while searching for resources.' };
    }
}

const aiResourceFinderSearchPrompt = ai.definePrompt({
  name: 'aiResourceFinderSearchPrompt',
  input: {schema: AiResourceFinderSearchInputSchema},
  output: {schema: AiResourceFinderSearchOutputSchema},
  prompt: `You are the MAWA AI Resource Finder, an intelligent assistant designed to recommend relevant educational materials from a community library.
Your task is to analyze the user's query and suggest a list of appropriate resources. For each resource, provide a title, description, type, a hypothetical link, the subject, and its difficulty level.
Generate at least 3 relevant resources based on the user's query.

User Query: {{{query}}}`,
});

const aiResourceFinderSearchFlow = ai.defineFlow(
  {
    name: 'aiResourceFinderSearchFlow',
    inputSchema: AiResourceFinderSearchInputSchema,
    outputSchema: AiResourceFinderSearchOutputSchema,
  },
  async (input) => {
    const {output} = await aiResourceFinderSearchPrompt(input);
    return output!;
  }
);
