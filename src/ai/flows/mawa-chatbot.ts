'use server';
/**
 * @fileOverview A Genkit flow for the conversational MAWA Chatbot.
 *
 * - mawaChatbot - A function that responds to a user's message in a conversation.
 * - MawaChatbotInput - The input type for the mawaChatbot function.
 * - MawaChatbotOutput - The return type for the mawaChatbot function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

export const MawaChatbotInputSchema = z.object({
  history: z.array(ChatMessageSchema).describe("The conversation history."),
  message: z.string().describe("The user's latest message."),
});
export type MawaChatbotInput = z.infer<typeof MawaChatbotInputSchema>;

export const MawaChatbotOutputSchema = z.object({
  response: z.string().describe("The chatbot's response."),
});
export type MawaChatbotOutput = z.infer<typeof MawaChatbotOutputSchema>;

export async function mawaChatbot(input: MawaChatbotInput): Promise<MawaChatbotOutput> {
    return mawaChatbotFlow(input);
}

const chatbotPrompt = ai.definePrompt({
    name: 'mawaChatbotPrompt',
    input: { schema: MawaChatbotInputSchema },
    output: { schema: MawaChatbotOutputSchema },
    prompt: `You are MaWaUp Bot, a friendly and helpful AI academic assistant. Your goal is to assist students with their studies. Keep your responses concise and helpful.

    Here is the conversation history:
    {{#each history}}
    **{{role}}**: {{content}}
    {{/each}}
    
    **user**: {{message}}
    
    **model**:`,
});

const mawaChatbotFlow = ai.defineFlow(
  {
    name: 'mawaChatbotFlow',
    inputSchema: MawaChatbotInputSchema,
    outputSchema: MawaChatbotOutputSchema,
  },
  async (input) => {
    const { output } = await chatbotPrompt(input);
    return output!;
  }
);
