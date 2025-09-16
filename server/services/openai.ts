import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface DocumentAnalysis {
  summary: string;
  extractedFields: {
    personalInfo?: {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
    };
    dates?: {
      startDate?: string;
      endDate?: string;
    };
  };
  suggestions: string[];
  confidence: number;
}

export async function analyzeDocument(content: string): Promise<DocumentAnalysis> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a government document analysis expert specializing in official documents like driver's licenses, passports, government-issued IDs, SSN cards, birth certificates, state of origin documents, utility bills, paychecks, pay slips, and bank statements. Extract key information including personal details, document numbers, dates, and provide relevant suggestions. Respond with JSON in this format: { 'summary': string, 'extractedFields': { 'personalInfo': { 'name': string, 'email': string, 'phone': string, 'address': string, 'dateOfBirth': string, 'ssn': string, 'documentNumber': string }, 'dates': { 'issueDate': string, 'expirationDate': string, 'startDate': string, 'endDate': string }, 'documentType': string, 'issuingAuthority': string }, 'suggestions': string[], 'confidence': number }"
        },
        {
          role: "user",
          content: `Analyze this government/official document content and identify the document type (driver's license, passport, government ID, SSN card, birth certificate, state of origin, utility bill, paycheck, pay slip, bank statement, etc.):\n\n${content}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      summary: result.summary || "No summary available",
      extractedFields: result.extractedFields || {},
      suggestions: result.suggestions || [],
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5))
    };
  } catch (error) {
    throw new Error("Failed to analyze document: " + (error as Error).message);
  }
}

export async function improveContent(content: string, prompt: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a professional document editor. Improve the given content based on the user's instructions while maintaining the original structure and meaning."
        },
        {
          role: "user",
          content: `Original content:\n\n${content}\n\nImprovement instructions: ${prompt}\n\nPlease provide the improved version:`
        }
      ],
    });

    return response.choices[0].message.content || content;
  } catch (error) {
    throw new Error("Failed to improve content: " + (error as Error).message);
  }
}

export async function updateDocumentFields(content: string, fieldUpdates: any): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a document editor. Update the document content with the provided field changes while maintaining the document's structure and formatting."
        },
        {
          role: "user",
          content: `Document content:\n\n${content}\n\nField updates:\n${JSON.stringify(fieldUpdates, null, 2)}\n\nPlease update the document with these changes:`
        }
      ],
    });

    return response.choices[0].message.content || content;
  } catch (error) {
    throw new Error("Failed to update document fields: " + (error as Error).message);
  }
}

export async function generateDocument(description: string, type: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a professional document generator. Create a ${type} based on the user's description. Ensure proper formatting and professional structure.`
        },
        {
          role: "user",
          content: `Create a ${type} with the following requirements:\n\n${description}`
        }
      ],
    });

    return response.choices[0].message.content || "";
  } catch (error) {
    throw new Error("Failed to generate document: " + (error as Error).message);
  }
}

export async function analyzeImage(base64Image: string): Promise<string> {
  try {
    const visionResponse = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this government document image (driver's license, passport, government ID, SSN card, birth certificate, utility bill, paycheck, bank statement, etc.) and extract all readable text content. Focus on personal information, document numbers, dates, addresses, and other official details. Handle both printed and handwritten text."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      max_tokens: 1000,
    });

    return visionResponse.choices[0].message.content || "";
  } catch (error) {
    throw new Error("Failed to analyze image: " + (error as Error).message);
  }
}
