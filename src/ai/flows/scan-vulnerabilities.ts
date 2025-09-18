'use server';

/**
 * @fileOverview Scans for vulnerabilities in a given device or software.
 *
 * - scanVulnerabilities - A function that scans for vulnerabilities.
 * - ScanVulnerabilitiesInput - The input type for the scanVulnerabilities function.
 * - ScanVulnerabilitiesOutput - The return type for the scanVulnerabilities function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ScanVulnerabilitiesInputSchema = z.object({
  target: z.string().describe('The device, software, or URL to scan for vulnerabilities.'),
});
export type ScanVulnerabilitiesInput = z.infer<typeof ScanVulnerabilitiesInputSchema>;

const VulnerabilitySchema = z.object({
  cve: z.string().describe("The CVE ID of the vulnerability (e.g., 'CVE-2024-12345')."),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low', 'Informational']).describe('The severity of the vulnerability.'),
  description: z.string().describe('A brief description of the vulnerability.'),
  remediation: z.string().describe('The recommended action to fix the vulnerability.'),
});

const ScanVulnerabilitiesOutputSchema = z.object({
  vulnerabilities: z.array(VulnerabilitySchema).describe('A list of found vulnerabilities.'),
});
export type ScanVulnerabilitiesOutput = z.infer<typeof ScanVulnerabilitiesOutputSchema>;

export async function scanVulnerabilities(input: ScanVulnerabilitiesInput): Promise<ScanVulnerabilitiesOutput> {
  return scanVulnerabilitiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scanVulnerabilitiesPrompt',
  input: {schema: ScanVulnerabilitiesInputSchema},
  output: {schema: ScanVulnerabilitiesOutputSchema},
  prompt: `You are a cybersecurity expert performing a vulnerability scan. You are a simulated scanner, so you will generate a realistic but fictional list of vulnerabilities for the given target.

  Target: {{{target}}}

  Generate a list of 3 to 5 fictional vulnerabilities for this target. Include a mix of severities. For each vulnerability, provide a CVE ID, severity, description, and remediation advice.`,
});

const scanVulnerabilitiesFlow = ai.defineFlow(
  {
    name: 'scanVulnerabilitiesFlow',
    inputSchema: ScanVulnerabilitiesInputSchema,
    outputSchema: ScanVulnerabilitiesOutputSchema,
  },
  async input => {
    // In a real application, you would use a tool to perform a real scan.
    // For this educational tool, we'll use the prompt to generate a simulated result.
    const {output} = await prompt(input);
    return output!;
  }
);
