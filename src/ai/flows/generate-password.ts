'use server';

/**
 * @fileOverview Generates a strong and unique password for the user.
 *
 * - generatePassword - A function that generates a password based on user-defined criteria.
 * - GeneratePasswordInput - The input type for the generatePassword function.
 * - GeneratePasswordOutput - The return type for the generatePassword function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePasswordInputSchema = z.object({
  length: z
    .number()
    .default(16)
    .describe('The desired length of the password.  Must be between 8 and 128 characters.'),
  includeNumbers: z
    .boolean()
    .default(true)
    .describe('Whether to include numbers in the password.'),
  includeSymbols: z
    .boolean()
    .default(true)
    .describe('Whether to include symbols in the password.'),
});
export type GeneratePasswordInput = z.infer<typeof GeneratePasswordInputSchema>;

const GeneratePasswordOutputSchema = z.object({
  password: z.string().describe('The generated password.'),
  explanation: z.string().describe('An explanation of why the password is secure.'),
});
export type GeneratePasswordOutput = z.infer<typeof GeneratePasswordOutputSchema>;

export async function generatePassword(input: GeneratePasswordInput): Promise<GeneratePasswordOutput> {
  return generatePasswordFlow(input);
}

const generatePasswordPrompt = ai.definePrompt({
  name: 'generatePasswordPrompt',
  input: {schema: GeneratePasswordInputSchema},
  output: {schema: GeneratePasswordOutputSchema},
  prompt: `You are a security expert whose job is to generate strong passwords for users.  You will generate a password based on the specified criteria, and also explain why the password is secure.

Password length: {{length}}
Include numbers: {{includeNumbers}}
Include symbols: {{includeSymbols}}`,
});

const generatePasswordFlow = ai.defineFlow(
  {
    name: 'generatePasswordFlow',
    inputSchema: GeneratePasswordInputSchema,
    outputSchema: GeneratePasswordOutputSchema,
  },
  async input => {
    const {output} = await generatePasswordPrompt(input);
    return output!;
  }
);
