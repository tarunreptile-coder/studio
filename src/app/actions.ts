
'use server';

import { z } from 'zod';

const RagSourceSchema = z.object({
  metadata: z.record(z.any()),
  link: z.string(),
  matchCount: z.number().optional(),
  content: z.string().optional(),
});

const RagResponseSchema = z.object({
  message: z.string().optional(),
  generatedText: z.string(),
  sessionId: z.string(),
  conversationHistory: z.array(z.any()).optional(),
  sources: z.array(RagSourceSchema),
});

export type RagResponse = z.infer<typeof RagResponseSchema>;

export async function searchRag(
  prompt: string,
  sessionId: string
): Promise<RagResponse> {
  const endpoint = 'https://n63lvu2frh7tchqi5taofnrwai0iszkt.lambda-url.us-east-1.on.aws/';
  
  const body = {
    sessionId: sessionId,
    prompt: prompt,
    knowledgeBaseIds: ['MRVBEQ2VOI'],
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('API Error:', response.status, errorBody);
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    
    const parsedData = RagResponseSchema.safeParse(data);

    if (!parsedData.success) {
      console.error('Zod Validation Error:', parsedData.error.errors);
      throw new Error('Invalid API response format.');
    }

    return parsedData.data;
  } catch (error) {
    console.error('Error during RAG search:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to fetch search results.');
  }
}
