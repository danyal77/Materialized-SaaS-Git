import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface ProductIdentification {
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  description: string;
  suggestedTags: string[];
  estimatedPrice?: string;
}

export interface VideoAnalysisResult {
  products: ProductIdentification[];
  scene: string;
  suggestedOverlayPositions: Array<{
    x: number;
    y: number;
    confidence: number;
  }>;
  totalProducts: number;
}

export async function analyzeVideoFrame(base64Image: string): Promise<VideoAnalysisResult> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert at identifying products in video frames for e-commerce integration. 
          Analyze the image and identify all visible products that could be sold online. 
          For each product, provide confidence score, bounding box coordinates (as percentages), description, and suggested tags.
          Also suggest optimal overlay positions for product hotspots.
          Respond with JSON in this exact format: {
            "products": [
              {
                "confidence": number,
                "boundingBox": { "x": number, "y": number, "width": number, "height": number },
                "description": string,
                "suggestedTags": string[],
                "estimatedPrice": string
              }
            ],
            "scene": string,
            "suggestedOverlayPositions": [{ "x": number, "y": number, "confidence": number }],
            "totalProducts": number
          }`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Identify all products in this video frame that could be sold in an e-commerce setting. Focus on items like electronics, clothing, home goods, beauty products, fitness equipment, kitchen items, etc."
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
      response_format: { type: "json_object" },
      max_tokens: 1500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      products: result.products || [],
      scene: result.scene || "Unknown scene",
      suggestedOverlayPositions: result.suggestedOverlayPositions || [],
      totalProducts: result.totalProducts || 0
    };
  } catch (error) {
    console.error("Error analyzing video frame:", error);
    throw new Error("Failed to analyze video frame with AI: " + (error as Error).message);
  }
}

export async function generateProductDescription(productTitle: string, imageBase64?: string): Promise<{
  description: string;
  suggestedPrice: string;
  category: string;
}> {
  try {
    const messages: any[] = [
      {
        role: "system",
        content: `You are an expert product copywriter. Generate compelling product descriptions, suggest appropriate pricing, and categorize products. 
        Respond with JSON in this format: {
          "description": string,
          "suggestedPrice": string,
          "category": string
        }`
      }
    ];

    if (imageBase64) {
      messages.push({
        role: "user",
        content: [
          {
            type: "text",
            text: `Generate a compelling product description, suggest a price, and categorize this product: ${productTitle}`
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${imageBase64}`
            }
          }
        ],
      });
    } else {
      messages.push({
        role: "user",
        content: `Generate a compelling product description, suggest a price, and categorize this product: ${productTitle}`
      });
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages,
      response_format: { type: "json_object" },
      max_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      description: result.description || "Product description not available",
      suggestedPrice: result.suggestedPrice || "$0.00",
      category: result.category || "General"
    };
  } catch (error) {
    console.error("Error generating product description:", error);
    throw new Error("Failed to generate product description: " + (error as Error).message);
  }
}
