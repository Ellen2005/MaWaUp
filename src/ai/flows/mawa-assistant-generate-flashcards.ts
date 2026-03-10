'use server';
/**
 * @fileOverview This file implements a Genkit flow for the MAWA Assistant to generate flashcards from lecture materials.
 *
 * - mawaAssistantGenerateFlashcards - An asynchronous function that takes lecture material text and returns an array of flashcards.
 * - MawaAssistantGenerateFlashcardsInput - The input type for the mawaAssistantGenerateFlashcards function.
 * - MawaAssistantGenerateFlashcardsOutput - The return type for the mawaAssistantGenerateFlashcards function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MawaAssistantGenerateFlashcardsInputSchema = z.object({
  lectureMaterialText: z
    .string()
    .describe(
      'The text content of lecture materials (notes, slides) from which to generate flashcards.'
    ),
});
export type MawaAssistantGenerateFlashcardsInput = z.infer<
  typeof MawaAssistantGenerateFlashcardsInputSchema
>;

const FlashcardSchema = z.object({
  front: z
    .string()
    .describe('The key term or concept for the front of the flashcard.'),
  back: z
    .string()
    .describe('The definition or explanation for the back of the flashcard.'),
});

const MawaAssistantGenerateFlashcardsOutputSchema = z.array(FlashcardSchema);
export type MawaAssistantGenerateFlashcardsOutput = z.infer<
  typeof MawaAssistantGenerateFlashcardsOutputSchema
>;

export async function mawaAssistantGenerateFlashcards(
  input: MawaAssistantGenerateFlashcardsInput
): Promise<MawaAssistantGenerateFlashcardsOutput> {
  return mawaAssistantGenerateFlashcardsFlow(input);
}

const mawaAssistantFlashcardsPrompt = ai.definePrompt({
  name: 'mawaAssistantFlashcardsPrompt',
  input: {schema: MawaAssistantGenerateFlashcardsInputSchema},
  output: {schema: MawaAssistantGenerateFlashcardsOutputSchema},
  prompt: `You are an AI assistant specialized in creating study aids.
Your task is to analyze the provided lecture material and generate a list of flashcards in JSON format.
Each flashcard should contain a key term or concept on the 'front' and its concise definition or explanation on the 'back'.
Focus on extracting the most important information that a student would need to memorize for understanding the subject.

Lecture Material:
{{{lectureMaterialText}}}`,
});

const mawaAssistantGenerateFlashcardsFlow = ai.defineFlow(
  {
    name: 'mawaAssistantGenerateFlashcardsFlow',
    inputSchema: MawaAssistantGenerateFlashcardsInputSchema,
    outputSchema: MawaAssistantGenerateFlashcardsOutputSchema,
  },
  async input => {
    const {output} = await mawaAssistantFlashcardsPrompt(input);
    return output!;
  }
);
