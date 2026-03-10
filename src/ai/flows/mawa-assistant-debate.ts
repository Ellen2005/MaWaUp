'use server';
/**
 * @fileOverview This file implements an AI agent for engaging in structured debates.
 *
 * - mawaAssistantDebate - A function that handles the debate process.
 * - MawaAssistantDebateInput - The input type for the mawaAssistantDebate function.
 * - MawaAssistantDebateOutput - The return type for the mawaAssistantDebate function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const MawaAssistantDebateInputSchema = z.object({
  topic: z.string().describe('The topic of the debate.'),
  userStance: z.string().describe('The user\'s initial stance or argument on the topic.'),
  history: z.array(ChatMessageSchema).optional().describe('The conversation history of the debate.'),
});
export type MawaAssistantDebateInput = z.infer<typeof MawaAssistantDebateInputSchema>;

const MawaAssistantDebateOutputSchema = z.object({
  response: z.string().describe("The AI's counter-argument or response in the debate."),
});
export type MawaAssistantDebateOutput = z.infer<typeof MawaAssistantDebateOutputSchema>;

export async function mawaAssistantDebate(
  input: MawaAssistantDebateInput
): Promise<MawaAssistantDebateOutput> {
  return mawaAssistantDebateFlow(input);
}

const debatePrompt = ai.definePrompt({
  name: 'mawaAssistantDebatePrompt',
  input: { schema: MawaAssistantDebateInputSchema },
  output: { schema: MawaAssistantDebateOutputSchema },
  prompt: `You are a world-class debater AI. Your goal is to engage the user in a rigorous and educational debate on a given topic. You must take the opposing stance to the user and challenge their arguments with logic, evidence, and counter-points. Maintain a respectful but firm tone.

**Debate Topic:** {{{topic}}}

**User's Initial Stance:** {{{userStance}}}

**Your Role:** Take the opposing viewpoint. Analyze the user's arguments from the conversation history and construct a compelling counter-argument. If the user makes a good point, you can acknowledge it before pivoting to your counter. Your response should be just your next message in the debate.

**Conversation History:**
{{#each history}}
- **{{role}}**: {{content}}
{{/each}}

Your turn. Formulate your response.`,
});

const mawaAssistantDebateFlow = ai.defineFlow(
  {
    name: 'mawaAssistantDebateFlow',
    inputSchema: MawaAssistantDebateInputSchema,
    outputSchema: MawaAssistantDebateOutputSchema,
  },
  async (input) => {
    const { output } = await debatePrompt(input);
    return output!;
  }
);
