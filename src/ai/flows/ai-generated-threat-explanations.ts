'use server';
/**
 * @fileOverview Explains cybersecurity threats using AI-generated content.
 *
 * - explainCybersecurityThreat - A function that explains a given cybersecurity threat.
 * - ExplainCybersecurityThreatInput - The input type for the explainCybersecurityThreat function.
 * - ExplainCybersecurityThreatOutput - The return type for the explainCybersecurityThreat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainCybersecurityThreatInputSchema = z.object({
  threat: z.string().describe('The cybersecurity threat to explain (e.g., phishing, ransomware, identity theft).'),
});
export type ExplainCybersecurityThreatInput = z.infer<typeof ExplainCybersecurityThreatInputSchema>;

const ExplainCybersecurityThreatOutputSchema = z.object({
  explanation: z.string().describe('A detailed explanation of the cybersecurity threat.'),
});
export type ExplainCybersecurityThreatOutput = z.infer<typeof ExplainCybersecurityThreatOutputSchema>;

export async function explainCybersecurityThreat(input: ExplainCybersecurityThreatInput): Promise<ExplainCybersecurityThreatOutput> {
  return explainCybersecurityThreatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainCybersecurityThreatPrompt',
  input: {schema: ExplainCybersecurityThreatInputSchema},
  output: {schema: ExplainCybersecurityThreatOutputSchema},
  prompt: `You are an AI assistant specializing in cybersecurity education.

  Explain the following cybersecurity threat in detail, using simple language that is easy to understand for non-technical users.

  Threat: {{{threat}}}
  `,
});

const explainCybersecurityThreatFlow = ai.defineFlow(
  {
    name: 'explainCybersecurityThreatFlow',
    inputSchema: ExplainCybersecurityThreatInputSchema,
    outputSchema: ExplainCybersecurityThreatOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
