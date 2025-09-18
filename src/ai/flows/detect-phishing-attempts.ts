// src/ai/flows/detect-phishing-attempts.ts
'use server';

/**
 * @fileOverview Detects potential phishing attempts from text or image input.
 *
 * - detectPhishingAttempt - A function that analyzes text/image for phishing attempts.
 * - DetectPhishingAttemptInput - The input type for the detectPhishingAttempt function.
 * - DetectPhishingAttemptOutput - The return type for the detectPhishingAttempt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectPhishingAttemptInputSchema = z.object({
  text: z.string().describe('The text to analyze for phishing attempts.'),
  image: z.string().optional().describe(
    "An optional image of the content to analyze, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
});
export type DetectPhishingAttemptInput = z.infer<typeof DetectPhishingAttemptInputSchema>;

const DetectPhishingAttemptOutputSchema = z.object({
  isPhishing: z.boolean().describe('Whether the input text is likely a phishing attempt.'),
  confidence: z.number().describe('The confidence level (0-1) that the input is a phishing attempt.'),
  explanation: z.string().describe('Explanation of why the text is classified as phishing or not.'),
});
export type DetectPhishingAttemptOutput = z.infer<typeof DetectPhishingAttemptOutputSchema>;

export async function detectPhishingAttempt(input: DetectPhishingAttemptInput): Promise<DetectPhishingAttemptOutput> {
  return detectPhishingAttemptFlow(input);
}

const detectPhishingAttemptPrompt = ai.definePrompt({
  name: 'detectPhishingAttemptPrompt',
  input: {schema: DetectPhishingAttemptInputSchema},
  output: {schema: DetectPhishingAttemptOutputSchema},
  prompt: `You are an AI assistant specializing in detecting phishing attempts. Analyze the following content and determine if it is a phishing attempt. Provide a confidence level (0-1) and explain your reasoning.
  
  {{#if image}}
  Image:
  {{media url=image}}
  {{/if}}

  Text:
  {{{text}}}
  `,
});

const detectPhishingAttemptFlow = ai.defineFlow(
  {
    name: 'detectPhishingAttemptFlow',
    inputSchema: DetectPhishingAttemptInputSchema,
    outputSchema: DetectPhishingAttemptOutputSchema,
  },
  async input => {
    const {output} = await detectPhishingAttemptPrompt(input);
    return output!;
  }
);
