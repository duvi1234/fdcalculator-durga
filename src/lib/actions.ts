"use server";

import {
  assessInvestmentSuitability,
  type InvestmentSuitabilityInput,
} from "@/ai/flows/investment-suitability-assessment";
import {
  getInvestmentAdvice,
  type InvestmentAdviceInput,
} from "@/ai/flows/return-insights-and-strategies";

export async function getAiSuitability(input: InvestmentSuitabilityInput) {
  try {
    const { advice } = await assessInvestmentSuitability(input);
    return advice;
  } catch (error) {
    console.error("Error assessing investment suitability:", error);
    return "An error occurred while fetching AI advice. Please try again.";
  }
}

export async function getAiInsights(input: InvestmentAdviceInput) {
  try {
    const { insights } = await getInvestmentAdvice(input);
    return insights;
  } catch (error) {
    console.error("Error getting investment insights:", error);
    return "An error occurred while fetching AI insights. Please try again.";
  }
}
