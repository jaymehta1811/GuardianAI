'use server';

/**
 * @fileOverview An AI agent that analyzes an image for security threats.
 *
 * - analyzeScreenForThreats - A function that analyzes an image for security threats.
 * - AnalyzeScreenForThreatsInput - The input type for the analyzeScreenForThreats function.
 * - AnalyzeScreenForThreatsOutput - The return type for the analyzeScreenForThreats function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeScreenForThreatsInputSchema = z.object({
    imageDataUri: z.string().describe("An image of a screen, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type AnalyzeScreenForThreatsInput = z.infer<typeof AnalyzeScreenForThreatsInputSchema>;

const ThreatSchema = z.object({
    severity: z.enum(['Critical', 'High', 'Medium', 'Low', 'Informational']).describe('The severity of the threat.'),
    description: z.string().describe('A brief description of the threat.'),
    recommendation: z.string().describe('The recommended action to mitigate the threat.'),
});

const AnalyzeScreenForThreatsOutputSchema = z.object({
    threats: z.array(ThreatSchema).describe('A list of found threats.'),
});
export type AnalyzeScreenForThreatsOutput = z.infer<typeof AnalyzeScreenForThreatsOutputSchema>;


export async function analyzeScreenForThreats(input: AnalyzeScreenForThreatsInput): Promise<AnalyzeScreenForThreatsOutput> {
  return analyzeScreenForThreatsFlow(input);
}

const prompt = ai.definePrompt({
    name: 'analyzeScreenForThreatsPrompt',
    input: {schema: AnalyzeScreenForThreatsInputSchema},
    output: {schema: AnalyzeScreenForThreatsOutputSchema},
    prompt: `You are a cybersecurity expert. Analyze the following screenshot for potential security threats. 
    
    Look for things like:
    - Exposed sensitive information (e.g., passwords, API keys, bank account numbers).
    - Unsecured websites (non-HTTPS).
    - Suspicious pop-ups or adware.
    - Outdated software notifications.
    - Phishing indicators.
    
    For each threat you identify, provide a severity, a description, and a recommendation. If no threats are found, return an empty array.

    Image: {{media url=imageDataUri}}
    `,
});

const analyzeScreenForThreatsFlow = ai.defineFlow(
  {
    name: 'analyzeScreenForThreatsFlow',
    inputSchema: AnalyzeScreenForThreatsInputSchema,
    outputSchema: AnalyzeScreenForThreatsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
