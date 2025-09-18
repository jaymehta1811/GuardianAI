'use server';
/**
 * @fileOverview Explains cybersecurity terms and security risks in a user-friendly way.
 *
 * - explainSecurityRisk - A function that explains a given security risk.
 * - ExplainSecurityRiskInput - The input type for the explainSecurityRisk function.
 * - ExplainSecurityRiskOutput - The return type for the explainSecurityRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainSecurityRiskInputSchema = z.object({
  term: z.string().describe('The cybersecurity term or security risk to explain.'),
  image: z.string().optional().describe(
    "An optional image providing context for the term, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
});
export type ExplainSecurityRiskInput = z.infer<typeof ExplainSecurityRiskInputSchema>;

const ExplainSecurityRiskOutputSchema = z.object({
  explanation: z.string().describe('A user-friendly explanation of the cybersecurity term or security risk.'),
});
export type ExplainSecurityRiskOutput = z.infer<typeof ExplainSecurityRiskOutputSchema>;

export async function explainSecurityRisk(input: ExplainSecurityRiskInput): Promise<ExplainSecurityRiskOutput> {
  return explainSecurityRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainSecurityRiskPrompt',
  input: {schema: ExplainSecurityRiskInputSchema},
  output: {schema: ExplainSecurityRiskOutputSchema},
  prompt: `You are a cybersecurity expert who can explain complex security topics in a way that anyone can understand.
  
  Please explain the following term or risk in simple terms. If an image is provided, use it as context.

  {{#if image}}
  Image context:
  {{media url=image}}
  {{/if}}

  Term/Risk: {{term}}`,
});

const explainSecurityRiskFlow = ai.defineFlow(
  {
    name: 'explainSecurityRiskFlow',
    inputSchema: ExplainSecurityRiskInputSchema,
    outputSchema: ExplainSecurityRiskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
