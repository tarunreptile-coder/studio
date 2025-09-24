'use server';

/**
 * @fileOverview Summarizes search results from a RAG search.
 *
 * - summarizeSearchResults - A function that summarizes search results.
 * - SummarizeSearchResultsInput - The input type for the summarizeSearchResults function.
 * - SummarizeSearchResultsOutput - The return type for the summarizeSearchResults function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeSearchResultsInputSchema = z.object({
  generatedText: z.string().describe('The generated text from the RAG search.'),
  sources: z.array(
    z.object({
      metadata: z.record(z.any()),
      link: z.string(),
    })
  ).describe('The sources from the RAG search.'),
});
export type SummarizeSearchResultsInput = z.infer<typeof SummarizeSearchResultsInputSchema>;

const SummarizeSearchResultsOutputSchema = z.object({
  summary: z.string().describe('A short summary of the search results.'),
});
export type SummarizeSearchResultsOutput = z.infer<typeof SummarizeSearchResultsOutputSchema>;

export async function summarizeSearchResults(input: SummarizeSearchResultsInput): Promise<SummarizeSearchResultsOutput> {
  return summarizeSearchResultsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeSearchResultsPrompt',
  input: {schema: SummarizeSearchResultsInputSchema},
  output: {schema: SummarizeSearchResultsOutputSchema},
  prompt: `Summarize the following search results from the RAG search:

Generated Text: {{{generatedText}}}

Sources:
{{#each sources}}
Source Document URL: {{{link}}}
Metadata: {{{metadata}}}
{{/each}}

Provide a concise summary of the main points from the generated text and sources.`,
});

const summarizeSearchResultsFlow = ai.defineFlow(
  {
    name: 'summarizeSearchResultsFlow',
    inputSchema: SummarizeSearchResultsInputSchema,
    outputSchema: SummarizeSearchResultsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
