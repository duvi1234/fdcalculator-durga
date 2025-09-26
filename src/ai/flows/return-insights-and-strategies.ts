'use server';
/**
 * @fileOverview Provides AI-powered insights into investment returns and strategies.
 *
 * - getInvestmentAdvice - A function to fetch investment advice based on user inputs.
 * - InvestmentAdviceInput - The input type for the getInvestmentAdvice function.
 * - InvestmentAdviceOutput - The return type for the getInvestmentAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InvestmentAdviceInputSchema = z.object({
  investmentAmount: z.number().describe('The total amount of the investment.'),
  interestRate: z.number().describe('The annual interest rate of the investment.'),
  timePeriod: z.number().describe('The investment time period in years.'),
});
export type InvestmentAdviceInput = z.infer<typeof InvestmentAdviceInputSchema>;

const InvestmentAdviceOutputSchema = z.object({
  insights: z.string().describe('AI-powered advice on investment suitability, average returns, and investment strategies.'),
});
export type InvestmentAdviceOutput = z.infer<typeof InvestmentAdviceOutputSchema>;

export async function getInvestmentAdvice(input: InvestmentAdviceInput): Promise<InvestmentAdviceOutput> {
  return investmentAdviceFlow(input);
}

const investmentAdvicePrompt = ai.definePrompt({
  name: 'investmentAdvicePrompt',
  input: {schema: InvestmentAdviceInputSchema},
  output: {schema: InvestmentAdviceOutputSchema},
  prompt: `You are an AI investment assistant providing advice to users based on their investment parameters.

  Provide insights regarding average returns from different investment instruments and suggest investment strategies tailored to the user's specific conditions.

  Investment Amount: {{{investmentAmount}}}
  Interest Rate: {{{interestRate}}}
  Time Period: {{{timePeriod}}}

  Consider these factors to offer smarter decision-making strategies to the user.
  `, 
});

const investmentAdviceFlow = ai.defineFlow(
  {
    name: 'investmentAdviceFlow',
    inputSchema: InvestmentAdviceInputSchema,
    outputSchema: InvestmentAdviceOutputSchema,
  },
  async input => {
    const {output} = await investmentAdvicePrompt(input);
    return output!;
  }
);
