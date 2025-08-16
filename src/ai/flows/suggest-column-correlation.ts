'use server';

/**
 * @fileOverview A flow that suggests which column might best explain the distribution of another column in a dataset.
 *
 * - suggestColumnCorrelation - A function that suggests a correlating column.
 * - SuggestColumnCorrelationInput - The input type for the suggestColumnCorrelation function.
 * - SuggestColumnCorrelationOutput - The return type for the suggestColumnCorrelation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestColumnCorrelationInputSchema = z.object({
  datasetDescription: z
    .string()
    .describe('Description of the dataset, including column names and types.'),
  targetColumn: z.string().describe('The column to explain the distribution of.'),
});
export type SuggestColumnCorrelationInput = z.infer<
  typeof SuggestColumnCorrelationInputSchema
>;

const SuggestColumnCorrelationOutputSchema = z.object({
  suggestedColumn: z
    .string()
    .describe(
      'The column that might best explain the distribution of the target column.'
    ),
  reason: z
    .string()
    .describe('The reasoning behind the column suggestion.'),
});

export type SuggestColumnCorrelationOutput = z.infer<
  typeof SuggestColumnCorrelationOutputSchema
>;

export async function suggestColumnCorrelation(
  input: SuggestColumnCorrelationInput
): Promise<SuggestColumnCorrelationOutput> {
  return suggestColumnCorrelationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestColumnCorrelationPrompt',
  input: {schema: SuggestColumnCorrelationInputSchema},
  output: {schema: SuggestColumnCorrelationOutputSchema},
  prompt: `Given the following dataset description:

  {{datasetDescription}}

  Suggest a column that might best explain the distribution of the target column: {{targetColumn}}.

  Explain your reasoning.`,
});

const suggestColumnCorrelationFlow = ai.defineFlow(
  {
    name: 'suggestColumnCorrelationFlow',
    inputSchema: SuggestColumnCorrelationInputSchema,
    outputSchema: SuggestColumnCorrelationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
