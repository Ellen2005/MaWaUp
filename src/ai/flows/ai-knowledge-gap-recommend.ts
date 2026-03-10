'use server';
/**
 * @fileOverview This file implements an AI agent that analyzes a student's performance
 * to identify knowledge gaps and recommend specific topics or materials for revision.
 *
 * - aiKnowledgeGapRecommend - A function that handles the knowledge gap recommendation process.
 * - AIAknowledgeGapRecommendInput - The input type for the aiKnowledgeGapRecommend function.
 * - AIAknowledgeGapRecommendOutput - The return type for the aiKnowledgeGapRecommend function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIAknowledgeGapRecommendInputSchema = z.object({
  quizResults: z.array(
    z.object({
      topic: z.string().describe('The topic of the quiz.'),
      score: z.number().describe('The score obtained in the quiz (e.g., out of 100).'),
    })
  ).describe('A list of quiz results, each with a topic and score.'),
  assignmentScores: z.array(
    z.object({
      topic: z.string().describe('The topic of the assignment.'),
      score: z.number().describe('The score obtained in the assignment (e.g., out of 100).'),
    })
  ).describe('A list of assignment results, each with a topic and score.'),
  studyTimePerTopic: z.array(
    z.object({
      topic: z.string().describe('The topic studied.'),
      hours: z.number().describe('The number of hours spent studying this topic.'),
    })
  ).optional().describe('Optional: A list of study hours spent per topic.'),
});
export type AIAknowledgeGapRecommendInput = z.infer<typeof AIAknowledgeGapRecommendInputSchema>;

const AIAknowledgeGapRecommendOutputSchema = z.object({
  knowledgeGaps: z.array(z.string()).describe('A list of topics identified as knowledge gaps.'),
  recommendations: z.array(z.string()).describe('Specific recommendations for revision, e.g., "Revisit Chapter 3 on Probability".'),
});
export type AIAknowledgeGapRecommendOutput = z.infer<typeof AIAknowledgeGapRecommendOutputSchema>;

export async function aiKnowledgeGapRecommend(input: AIAknowledgeGapRecommendInput): Promise<AIAknowledgeGapRecommendOutput> {
  return aiKnowledgeGapRecommendFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiKnowledgeGapRecommendPrompt',
  input: {schema: AIAknowledgeGapRecommendInputSchema},
  output: {schema: AIAknowledgeGapRecommendOutputSchema},
  prompt: `You are an academic assistant for the MaWaUp application. Your task is to analyze a student's performance data and provide actionable insights to help them improve. Identify specific knowledge gaps and suggest concrete recommendations for revision.

Here is the student's performance data:

### Quiz Results:
{{#each quizResults}}- Topic: {{{topic}}}, Score: {{{score}}} out of 100
{{/each}}

### Assignment Scores:
{{#each assignmentScores}}- Topic: {{{topic}}}, Score: {{{score}}} out of 100
{{/each}}

{{#if studyTimePerTopic}}
### Study Time per Topic:
{{#each studyTimePerTopic}}- Topic: {{{topic}}}, Hours: {{{hours}}} hours
{{/each}}
{{/if}}

Based on this data, identify the student's primary knowledge gaps and provide specific, actionable recommendations for revision. The recommendations should be direct and helpful, guiding the student on what to do next. Output your response in a JSON object with 'knowledgeGaps' (an array of weak topics) and 'recommendations' (an array of actionable revision suggestions).`,
});

const aiKnowledgeGapRecommendFlow = ai.defineFlow(
  {
    name: 'aiKnowledgeGapRecommendFlow',
    inputSchema: AIAknowledgeGapRecommendInputSchema,
    outputSchema: AIAknowledgeGapRecommendOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
