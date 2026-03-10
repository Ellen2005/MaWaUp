'use server';
/**
 * @fileOverview This file implements a Genkit flow for the MAWA Assistant to summarize
 * lecture notes/slides and explain difficult topics.
 *
 * - mawaAssistantSummarizeExplain - A function to summarize and explain lecture content.
 * - MawaAssistantSummarizeExplainInput - The input type for the function.
 * - MawaAssistantSummarizeExplainOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MawaAssistantSummarizeExplainInputSchema = z.object({
  lectureContent: z
    .string()
    .describe('The lecture notes or slides content as raw text.'),
  mediaContent: z
    .string()
    .optional()
    .describe(
      "Optional: Lecture slides or notes as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MawaAssistantSummarizeExplainInput = z.infer<typeof MawaAssistantSummarizeExplainInputSchema>;

const MawaAssistantSummarizeExplainOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the key concepts from the lecture material.'),
  explanationOfDifficultTopics: z
    .string()
    .describe('An explanation of potentially difficult topics identified in the material, if any.'),
});
export type MawaAssistantSummarizeExplainOutput = z.infer<typeof MawaAssistantSummarizeExplainOutputSchema>;

export async function mawaAssistantSummarizeExplain(
  input: MawaAssistantSummarizeExplainInput
): Promise<MawaAssistantSummarizeExplainOutput> {
  return mawaAssistantSummarizeExplainFlow(input);
}

const summarizeExplainPrompt = ai.definePrompt({
  name: 'mawaAssistantSummarizeExplainPrompt',
  input: {schema: MawaAssistantSummarizeExplainInputSchema},
  output: {schema: MawaAssistantSummarizeExplainOutputSchema},
  prompt: `You are MAWA Assistant, an academic assistant designed to help students quickly grasp lecture material.
Your task is to:
1. Provide a concise summary of the key concepts from the provided lecture notes/slides.
2. Identify any potentially difficult topics within the material and provide a clear, easy-to-understand explanation for each.

Lecture Content:
{{lectureContent}}

{{#if mediaContent}}
Visual Reference: {{media url=mediaContent}}
{{/if}}

Please format your response as a JSON object with 'summary' and 'explanationOfDifficultTopics' fields.`,
});

const mawaAssistantSummarizeExplainFlow = ai.defineFlow(
  {
    name: 'mawaAssistantSummarizeExplainFlow',
    inputSchema: MawaAssistantSummarizeExplainInputSchema,
    outputSchema: MawaAssistantSummarizeExplainOutputSchema,
  },
  async (input) => {
    const {output} = await summarizeExplainPrompt(input);
    return output!;
  }
);
