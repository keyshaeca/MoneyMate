'use server';
/**
 * @fileOverview This file implements a Genkit flow for an AI financial insight assistant.
 *
 * - financialInsightAssistant - A function that provides personalized financial insights based on user transactions and queries.
 * - FinancialInsightInput - The input type for the financialInsightAssistant function.
 * - FinancialInsightOutput - The return type for the financialInsightAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the schema for a single transaction
const TransactionSchema = z.object({
  type: z.enum(['pemasukan', 'pengeluaran']).describe('Type of transaction: "pemasukan" (income) or "pengeluaran" (expense).'),
  nominal: z.number().positive().describe('Nominal value of the transaction in IDR.'),
  category: z.string().describe('Category of the transaction (e.g., Makan, Transport, Gaji).'),
  date: z.string().datetime({ message: "Invalid date format, expected ISO 8601" }).describe('Date of the transaction in ISO 8601 format.'),
  note: z.string().optional().describe('Optional note for the transaction.'),
});

// Define the input schema for the financial insight flow
const FinancialInsightInputSchema = z.object({
  transactions: z.array(TransactionSchema).describe('A list of the user\'s transaction records.'),
  userQuery: z.string().describe('The user\'s specific question or request for financial insight, budgeting tips, or spending pattern analysis.'),
});
export type FinancialInsightInput = z.infer<typeof FinancialInsightInputSchema>;

// Define the output schema for the financial insight flow
const FinancialInsightOutputSchema = z.object({
  insight: z.string().describe('Personalized financial insights, budgeting tips, or spending pattern analysis provided by the AI.'),
});
export type FinancialInsightOutput = z.infer<typeof FinancialInsightOutputSchema>;

// Exported wrapper function
export async function financialInsightAssistant(input: FinancialInsightInput): Promise<FinancialInsightOutput> {
  return financialInsightAssistantFlow(input);
}

// Define the prompt for the financial insight assistant
const financialInsightPrompt = ai.definePrompt({
  name: 'financialInsightPrompt',
  input: {schema: FinancialInsightInputSchema},
  output: {schema: FinancialInsightOutputSchema},
  prompt: `You are MoneyMate, an AI financial advisor specializing in personal finance for Indonesian users.
Your goal is to help users make informed financial decisions by providing personalized insights, budgeting tips, and spending pattern analyses based on their transaction history.
All monetary values are in Indonesian Rupiah (IDR).

Here is the user's transaction history:
\`\`\`json
{{{json transactions}}}
\`\`\`

Here is the user's specific request or question:
{{{userQuery}}}

Based on the provided transaction history and the user's query, please provide a comprehensive and helpful financial insight.
Focus on actionable advice and clear explanations.
`,
});

// Define the Genkit flow
const financialInsightAssistantFlow = ai.defineFlow(
  {
    name: 'financialInsightAssistantFlow',
    inputSchema: FinancialInsightInputSchema,
    outputSchema: FinancialInsightOutputSchema,
  },
  async (input) => {
    const {output} = await financialInsightPrompt(input);
    return output!;
  }
);
