import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface VendorEvaluationResult {
  overallScore: number;
  recommendation: 'recommended' | 'consider' | 'not_recommended';
  costScore: number;
  deliveryScore: number;
  complianceScore: number;
  reasoningPoints: string[];
  riskFactors: string[];
}

export interface ContractAuditResult {
  criticalIssues: {
    type: string;
    description: string;
    severity: 'critical' | 'warning' | 'suggestion';
    section?: string;
  }[];
  overallRiskScore: number;
  recommendations: string[];
  complianceGaps: string[];
}

export interface CostOptimizationInsight {
  potentialSavings: number;
  recommendations: string[];
  riskLevel: 'low' | 'medium' | 'high';
  implementationEffort: 'low' | 'medium' | 'high';
}

export class AIService {
  async evaluateVendorQuotation(
    quotationData: {
      vendor: {
        name: string;
        rating: number;
        complianceScore: number;
        performanceHistory: string;
      };
      quotation: {
        totalCost: number;
        budget: number;
        deliveryTimeline: string;
        terms: string;
        items: any[];
      };
      requirements: {
        criteria: string[];
        priorities: string[];
        constraints: string[];
      };
    }
  ): Promise<VendorEvaluationResult> {
    try {
      const prompt = `
        Analyze this vendor quotation and provide a comprehensive evaluation:

        Vendor Information:
        - Name: ${quotationData.vendor.name}
        - Historical Rating: ${quotationData.vendor.rating}/5
        - Compliance Score: ${quotationData.vendor.complianceScore}%
        - Performance History: ${quotationData.vendor.performanceHistory}

        Quotation Details:
        - Total Cost: $${quotationData.quotation.totalCost}
        - Budget: $${quotationData.quotation.budget}
        - Delivery Timeline: ${quotationData.quotation.deliveryTimeline}
        - Terms: ${quotationData.quotation.terms}
        - Items Count: ${quotationData.quotation.items.length}

        Requirements:
        - Criteria: ${quotationData.requirements.criteria.join(', ')}
        - Priorities: ${quotationData.requirements.priorities.join(', ')}
        - Constraints: ${quotationData.requirements.constraints.join(', ')}

        Please provide a detailed evaluation in JSON format with the following structure:
        {
          "overallScore": number (0-100),
          "recommendation": "recommended" | "consider" | "not_recommended",
          "costScore": number (0-100),
          "deliveryScore": number (0-100),
          "complianceScore": number (0-100),
          "reasoningPoints": [array of key reasoning points],
          "riskFactors": [array of identified risks]
        }

        Base your evaluation on cost effectiveness, delivery feasibility, vendor reliability, and compliance with requirements.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are an expert procurement analyst specializing in vendor evaluation and risk assessment. Provide thorough, objective analysis based on the provided data."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result as VendorEvaluationResult;
    } catch (error) {
      console.error('AI Vendor Evaluation Error:', error);
      throw new Error('Failed to evaluate vendor quotation: ' + (error as Error).message);
    }
  }

  async auditContract(contractText: string, contractType: string): Promise<ContractAuditResult> {
    try {
      const prompt = `
        Perform a comprehensive audit of this ${contractType} contract and identify potential issues:

        Contract Text:
        ${contractText}

        Please analyze the contract for:
        1. Payment terms inconsistencies
        2. Delivery clause ambiguities
        3. Performance metric gaps
        4. Legal compliance issues
        5. Risk exposure areas
        6. Termination clause weaknesses

        Provide your analysis in JSON format:
        {
          "criticalIssues": [
            {
              "type": "issue type",
              "description": "detailed description",
              "severity": "critical" | "warning" | "suggestion",
              "section": "relevant contract section"
            }
          ],
          "overallRiskScore": number (0-100),
          "recommendations": [array of improvement recommendations],
          "complianceGaps": [array of compliance issues]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a legal expert specializing in contract analysis and risk assessment. Focus on identifying practical issues that could impact contract execution."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result as ContractAuditResult;
    } catch (error) {
      console.error('AI Contract Audit Error:', error);
      throw new Error('Failed to audit contract: ' + (error as Error).message);
    }
  }

  async generateCostOptimizationInsights(
    procurementData: {
      currentSpending: number;
      categories: { name: string; amount: number; vendors: number }[];
      historicalData: { period: string; amount: number }[];
      upcomingRequirements: string[];
    }
  ): Promise<CostOptimizationInsight> {
    try {
      const prompt = `
        Analyze procurement data and identify cost optimization opportunities:

        Current Spending: $${procurementData.currentSpending}
        
        Categories:
        ${procurementData.categories.map(c => `- ${c.name}: $${c.amount} (${c.vendors} vendors)`).join('\n')}

        Historical Spending:
        ${procurementData.historicalData.map(h => `- ${h.period}: $${h.amount}`).join('\n')}

        Upcoming Requirements:
        ${procurementData.upcomingRequirements.join('\n')}

        Provide cost optimization recommendations in JSON format:
        {
          "potentialSavings": number (dollar amount),
          "recommendations": [array of specific recommendations],
          "riskLevel": "low" | "medium" | "high",
          "implementationEffort": "low" | "medium" | "high"
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a procurement optimization expert. Focus on practical, implementable cost-saving strategies while maintaining quality and compliance."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result as CostOptimizationInsight;
    } catch (error) {
      console.error('AI Cost Optimization Error:', error);
      throw new Error('Failed to generate cost optimization insights: ' + (error as Error).message);
    }
  }

  async compareQuotations(quotations: any[]): Promise<{
    ranking: { quotationId: string; score: number; reasons: string[] }[];
    insights: string[];
  }> {
    try {
      const prompt = `
        Compare these quotations and provide a ranking with detailed analysis:

        Quotations:
        ${JSON.stringify(quotations, null, 2)}

        Provide comparison results in JSON format:
        {
          "ranking": [
            {
              "quotationId": "id",
              "score": number (0-100),
              "reasons": [array of ranking reasons]
            }
          ],
          "insights": [array of key insights from the comparison]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a procurement analyst expert at comparing vendor proposals. Consider cost, quality, delivery, risk, and strategic value."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result;
    } catch (error) {
      console.error('AI Quotation Comparison Error:', error);
      throw new Error('Failed to compare quotations: ' + (error as Error).message);
    }
  }
}

export const aiService = new AIService();
