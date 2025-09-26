// investment-suitability-assessment.ts
'use server';

/**
 * @fileOverview Provides AI-powered advice on the suitability of an investment based on user inputs.
 *
 * - assessInvestmentSuitability - A function that assesses the suitability of an investment.
 * - InvestmentSuitabilityInput - The input type for the assessInvestmentSuitability function.
 * - InvestmentSuitabilityOutput - The return type for the assessInvestmentSuitability function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InvestmentSuitabilityInputSchema = z.object({
  investmentAmount: z
    .number()
    .describe('The total amount of the investment.'),
  interestRate: z
    .number()
    .describe('The annual interest rate of the investment.'),
  timePeriod: z
    .number()
    .describe('The investment time period in years.'),
});
export type InvestmentSuitabilityInput = z.infer<
  typeof InvestmentSuitabilityInputSchema
>;

const InvestmentSuitabilityOutputSchema = z.object({
  advice: z
    .string()
    .describe(
      'AI-powered advice assessing the suitability of the investment based on the provided inputs.'
    ),
});

export type InvestmentSuitabilityOutput = z.infer<
  typeof InvestmentSuitabilityOutputSchema
>;

export async function assessInvestmentSuitability(
  input: InvestmentSuitabilityInput
): Promise<InvestmentSuitabilityOutput> {
  return assessInvestmentSuitabilityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'investmentSuitabilityPrompt',
  input: {schema: InvestmentSuitabilityInputSchema},
  output: {schema: InvestmentSuitabilityOutputSchema},
  prompt: `You are an AI investment advisor. Provide advice on the suitability of an investment based on the following information:

Investment Amount: {{{investmentAmount}}}
Interest Rate: {{{interestRate}}}
Time Period: {{{timePeriod}}} years

Consider factors such as risk tolerance, investment goals, and market conditions. Provide clear and concise advice to help the user make informed decisions. Return advice in a well-formatted paragraph.`,
});

const assessInvestmentSuitabilityFlow = ai.defineFlow(
  {
    name: 'assessInvestmentSuitabilityFlow',
    inputSchema: InvestmentSuitabilityInputSchema,
    outputSchema: InvestmentSuitabilityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
