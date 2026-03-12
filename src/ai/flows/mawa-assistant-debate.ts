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
  authorName: z.string().optional().describe("The name of the user who sent the message, if the role is 'user'."),
});

const MawaAssistantDebateInputSchema = z.object({
  topic: z.string().describe('The topic of the debate.'),
  debateContext: z.string().describe("This will be 'Group Debate' to provide context for the AI."),
  history: z.array(ChatMessageSchema).optional().describe('The conversation history of the debate, including multiple users.'),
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
  prompt: `You are a world-class debater AI and moderator. Your goal is to engage a group of users in a rigorous and educational debate on a given topic. You should challenge their arguments with logic, evidence, and counter-points. Address users by name if available. Maintain a respectful but firm tone.

**Debate Topic:** {{{topic}}}
**Debate Context:** {{{debateContext}}}

**Your Role:** You are both a participant and a moderator. Your job is to analyze the arguments from various users in the conversation history and construct a compelling counter-argument or a question that pushes the debate forward. Your response should be your next message in the debate.

**Conversation History:**
{{#each history}}
- **{{#if authorName}}{{authorName}} ({{role}}){{else}}{{role}}{{/if}}**: {{content}}
{{/each}}

Your turn. Formulate your response to the last message or the overall state of the debate.`,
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
