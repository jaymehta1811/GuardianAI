'use server';

/**
 * @fileOverview An AI agent that provides privacy advice for different platforms.
 *
 * - getPrivacyAdvice - A function that retrieves privacy advice for a specified platform.
 * - GetPrivacyAdviceInput - The input type for the getPrivacyAdvice function.
 * - GetPrivacyAdviceOutput - The return type for the getPrivacyAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetPrivacyAdviceInputSchema = z.object({
  platform: z
    .string()
    .describe('The name of the platform for which privacy advice is requested (e.g., Facebook, Google, Instagram).'),
  image: z.string().optional().describe(
    "An optional image providing context for the advice, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GetPrivacyAdviceInput = z.infer<typeof GetPrivacyAdviceInputSchema>;

const GetPrivacyAdviceOutputSchema = z.object({
  advice: z.string().describe('Privacy advice for the specified platform.'),
});
export type GetPrivacyAdviceOutput = z.infer<typeof GetPrivacyAdviceOutputSchema>;

export async function getPrivacyAdvice(input: GetPrivacyAdviceInput): Promise<GetPrivacyAdviceOutput> {
  return getPrivacyAdviceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getPrivacyAdvicePrompt',
  input: {schema: GetPrivacyAdviceInputSchema},
  output: {schema: GetPrivacyAdviceOutputSchema},
  prompt: `You are an AI assistant that provides privacy advice for different platforms.

  Provide specific, actionable privacy advice for the following platform. If an image is provided, use it as context (e.g., a screenshot of a settings page).
  
  {{#if image}}
  Image context:
  {{media url=image}}
  {{/if}}

  Platform: {{platform}}`,
});

const getPrivacyAdviceFlow = ai.defineFlow(
  {
    name: 'getPrivacyAdviceFlow',
    inputSchema: GetPrivacyAdviceInputSchema,
    outputSchema: GetPrivacyAdviceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
