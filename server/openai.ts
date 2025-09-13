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
  // Enhanced fields for scene-based analysis
  productId?: string; // Consistent ID across frames
  firstSeenAt?: number; // Timestamp when first detected
  lastSeenAt?: number; // Timestamp when last detected
  maxDisplayDuration?: number; // Max 10 seconds
  sceneContext?: string; // Scene where product appears
  inventoryMatch?: {
    productId: string;
    confidence: number;
    title: string;
    price: string;
  };
}

export interface SceneChange {
  timestamp: number; // When scene change occurred
  previousScene: string;
  newScene: string;
  confidence: number;
  sceneDescription: string;
}

export interface HashtagAnalysis {
  hashtags: string[];
  categories: string[];
  themes: string[];
  trendingTags: string[];
  productTags: string[];
  sceneTags: string[];
  brandTags: string[];
  generationMetadata: {
    generatedAt: string;
    confidence: number;
    method: "ai_generated" | "manual" | "hybrid";
    totalTagsGenerated: number;
    categoriesDetected: string[];
    frameworkUsed: string;
  };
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
  // Enhanced fields for scene-based analysis
  sceneChanges?: SceneChange[];
  frameTimestamp?: number;
  sceneId?: string;
  sceneConfidence?: number;
  // Hashtag analysis
  hashtagAnalysis?: HashtagAnalysis;
}

export interface MultiFrameAnalysisOptions {
  frameTimestamps: number[];
  previousAnalysis?: VideoAnalysisResult[];
  userInventory?: Array<{
    id: string;
    title: string;
    description: string;
    price: string;
    category: string;
    productType: string;
    color: string;
    style: string;
    imageUrl?: string;
  }>;
  confidenceThreshold?: number; // Default 0.7
  maxProductDuration?: number; // Default 10 seconds
  sceneChangeThreshold?: number; // Default 0.8
  includeHashtagGeneration?: boolean; // Default true
  videoTitle?: string;
  videoDescription?: string;
  brandContext?: string;
}

// Dedicated hashtag generation function
export async function generateVideoHashtags(
  base64Image: string,
  options: {
    videoTitle?: string;
    videoDescription?: string;
    detectedProducts?: ProductIdentification[];
    scene?: string;
    brandContext?: string;
    userInventory?: Array<{
      id: string;
      title: string;
      category: string;
      productType: string;
      color: string;
      style: string;
    }>;
  } = {}
): Promise<HashtagAnalysis> {
  try {
    const {
      videoTitle = "",
      videoDescription = "",
      detectedProducts = [],
      scene = "",
      brandContext = "",
      userInventory = []
    } = options;

    const productCategories = detectedProducts.map(p => p.description).join(", ");
    const inventoryCategories = userInventory.map(item => `${item.category} ${item.productType} ${item.color} ${item.style}`).join(", ");

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert hashtag generation specialist for video content marketing and e-commerce.
          Generate comprehensive, relevant hashtags for video content to maximize discoverability and engagement.
          
          HASHTAG GENERATION RULES:
          1. Generate 10-15 high-quality, relevant hashtags
          2. Include trending hashtags relevant to the content
          3. Mix broad (#fashion #style) and specific (#vintagedress #summerfashion) tags
          4. Consider platform algorithms (Instagram, TikTok, YouTube) for trending tags
          5. Include brand-specific and category-specific hashtags
          6. Focus on searchability and discovery potential
          
          RESPOND WITH JSON:
          {
            "hashtags": ["hashtag1", "hashtag2", ...], // Primary hashtags without # symbol
            "categories": ["category1", "category2", ...], // Main content categories
            "themes": ["theme1", "theme2", ...], // Content themes/moods
            "trendingTags": ["trend1", "trend2", ...], // Currently trending relevant tags
            "productTags": ["product1", "product2", ...], // Product-specific hashtags
            "sceneTags": ["scene1", "scene2", ...], // Scene/setting hashtags
            "brandTags": ["brand1", "brand2", ...], // Brand/style hashtags
            "generationMetadata": {
              "generatedAt": "${new Date().toISOString()}",
              "confidence": number, // 0-1 confidence score
              "method": "ai_generated",
              "totalTagsGenerated": number,
              "categoriesDetected": ["category1", "category2"],
              "frameworkUsed": "comprehensive_video_analysis"
            }
          }`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Generate hashtags for this video content:
              
              Video Title: ${videoTitle}
              Video Description: ${videoDescription}
              Scene Context: ${scene}
              Brand Context: ${brandContext}
              Detected Products: ${productCategories}
              User Inventory Categories: ${inventoryCategories}
              
              Focus on creating hashtags that will:
              1. Maximize discoverability in video libraries
              2. Appeal to target audiences interested in the products/content
              3. Include trending fashion, lifestyle, and product hashtags
              4. Support e-commerce and shopping intent
              5. Work across multiple social media platforms`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1500
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Ensure all required fields are present with defaults
    return {
      hashtags: result.hashtags || [],
      categories: result.categories || [],
      themes: result.themes || [],
      trendingTags: result.trendingTags || [],
      productTags: result.productTags || [],
      sceneTags: result.sceneTags || [],
      brandTags: result.brandTags || [],
      generationMetadata: {
        generatedAt: new Date().toISOString(),
        confidence: result.generationMetadata?.confidence || 0.8,
        method: "ai_generated" as const,
        totalTagsGenerated: (result.hashtags || []).length,
        categoriesDetected: result.categories || [],
        frameworkUsed: "comprehensive_video_analysis"
      }
    };
  } catch (error) {
    console.error("Error generating hashtags:", error);
    
    // Return minimal hashtag analysis on error
    return {
      hashtags: ["video", "content", "media"],
      categories: ["general"],
      themes: ["content"],
      trendingTags: [],
      productTags: [],
      sceneTags: [],
      brandTags: [],
      generationMetadata: {
        generatedAt: new Date().toISOString(),
        confidence: 0.1,
        method: "ai_generated" as const,
        totalTagsGenerated: 3,
        categoriesDetected: ["general"],
        frameworkUsed: "fallback_generation"
      }
    };
  }
}

// Enhanced scene-based analysis with timing information
export async function analyzeVideoFrameWithTiming(
  base64Image: string, 
  timestamp: number, 
  options: Partial<MultiFrameAnalysisOptions> = {}
): Promise<VideoAnalysisResult> {
  try {
    const { 
      confidenceThreshold = 0.7, 
      previousAnalysis = [], 
      userInventory = [],
      sceneChangeThreshold = 0.8,
      includeHashtagGeneration = true,
      videoTitle = "",
      videoDescription = "",
      brandContext = ""
    } = options;

    const previousScenes = previousAnalysis.map(a => a.scene).slice(-3); // Last 3 scenes for context
    const previousProducts = previousAnalysis.flatMap(a => a.products).slice(-10); // Last 10 products

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert at scene-based product identification for video e-commerce integration. 
          Analyze the image with timing context and previous frame analysis for consistent product tracking.
          
          IMPORTANT INSTRUCTIONS:
          1. Detect scene changes by comparing with previous scenes: ${previousScenes.join(', ')}
          2. Track products consistently across frames using similar descriptions/positions
          3. Apply confidence threshold of ${confidenceThreshold} for product detection
          4. Match detected products against user inventory when possible
          5. Calculate scene change confidence based on visual differences
          6. Provide unique product IDs for tracking across frames
          
          Respond with JSON in this exact format: {
            "products": [
              {
                "confidence": number,
                "boundingBox": { "x": number, "y": number, "width": number, "height": number },
                "description": string,
                "suggestedTags": string[],
                "estimatedPrice": string,
                "productId": string,
                "sceneContext": string
              }
            ],
            "scene": string,
            "sceneId": string,
            "sceneConfidence": number,
            "frameTimestamp": ${timestamp},
            "suggestedOverlayPositions": [{ "x": number, "y": number, "confidence": number }],
            "totalProducts": number,
            "sceneChanges": [
              {
                "timestamp": number,
                "previousScene": string,
                "newScene": string,
                "confidence": number,
                "sceneDescription": string
              }
            ]
          }`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this video frame at timestamp ${timestamp}s. 
              Previous scenes: ${previousScenes.join(', ')}
              Previous products: ${previousProducts.map(p => p.description).join(', ')}
              User inventory (${userInventory.length} items): ${userInventory.map(item => `${item.title} (${item.category})`).join(', ')}
              
              Focus on:
              1. Scene continuity and changes
              2. Product consistency across frames  
              3. Matching products to user inventory
              4. High-confidence product identification`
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
      max_tokens: 2000,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Post-process to add inventory matching
    const productsWithInventoryMatching = await enhanceProductsWithInventoryMatching(
      result.products || [], 
      userInventory,
      confidenceThreshold
    );

    // Generate hashtags if requested
    let hashtagAnalysis: HashtagAnalysis | undefined;
    if (includeHashtagGeneration) {
      try {
        hashtagAnalysis = await generateVideoHashtags(base64Image, {
          videoTitle,
          videoDescription,
          detectedProducts: productsWithInventoryMatching,
          scene: result.scene || "Unknown scene",
          brandContext,
          userInventory
        });
      } catch (error) {
        console.error("Error generating hashtags during frame analysis:", error);
        // Continue without hashtags if generation fails
        hashtagAnalysis = undefined;
      }
    }

    return {
      products: productsWithInventoryMatching,
      scene: result.scene || "Unknown scene",
      sceneId: result.sceneId || `scene_${timestamp}`,
      sceneConfidence: result.sceneConfidence || 0.5,
      frameTimestamp: timestamp,
      sceneChanges: result.sceneChanges || [],
      suggestedOverlayPositions: result.suggestedOverlayPositions || [],
      totalProducts: result.totalProducts || productsWithInventoryMatching.length,
      hashtagAnalysis
    };
  } catch (error) {
    console.error("Error analyzing video frame with timing:", error);
    throw new Error("Failed to analyze video frame with timing: " + (error as Error).message);
  }
}

// Multi-frame analysis with product duration tracking
export async function analyzeMultipleFrames(
  frames: Array<{ base64Image: string; timestamp: number }>,
  options: MultiFrameAnalysisOptions
): Promise<VideoAnalysisResult[]> {
  const {
    maxProductDuration = 10,
    confidenceThreshold = 0.7,
    userInventory = []
  } = options;

  const results: VideoAnalysisResult[] = [];
  let productTimeline: Map<string, { firstSeen: number; lastSeen: number; appearances: number }> = new Map();

  for (const frame of frames) {
    const analysisOptions = {
      confidenceThreshold,
      previousAnalysis: results,
      userInventory,
      sceneChangeThreshold: options.sceneChangeThreshold
    };

    const analysis = await analyzeVideoFrameWithTiming(
      frame.base64Image,
      frame.timestamp,
      analysisOptions
    );

    // Track product durations and enforce 10-second limit
    const validatedProducts = analysis.products.filter(product => {
      const productId = product.productId || `${product.description}_${product.boundingBox.x}_${product.boundingBox.y}`;
      
      if (!productTimeline.has(productId)) {
        productTimeline.set(productId, {
          firstSeen: frame.timestamp,
          lastSeen: frame.timestamp,
          appearances: 1
        });
        
        // Add timing metadata to product
        product.productId = productId;
        product.firstSeenAt = frame.timestamp;
        product.lastSeenAt = frame.timestamp;
        product.maxDisplayDuration = maxProductDuration;
        
        return true;
      } else {
        const timeline = productTimeline.get(productId)!;
        const duration = frame.timestamp - timeline.firstSeen;
        
        if (duration <= maxProductDuration) {
          timeline.lastSeen = frame.timestamp;
          timeline.appearances++;
          
          // Update timing metadata
          product.productId = productId;
          product.firstSeenAt = timeline.firstSeen;
          product.lastSeenAt = frame.timestamp;
          product.maxDisplayDuration = maxProductDuration;
          
          return true;
        } else {
          // Product has exceeded max duration, remove from timeline
          productTimeline.delete(productId);
          return false;
        }
      }
    });

    analysis.products = validatedProducts;
    results.push(analysis);
  }

  return results;
}

// Scene boundary detection for product retraction
export async function detectSceneBoundaries(
  analysisResults: VideoAnalysisResult[],
  sceneChangeThreshold: number = 0.8
): Promise<SceneChange[]> {
  const sceneChanges: SceneChange[] = [];
  
  for (let i = 1; i < analysisResults.length; i++) {
    const current = analysisResults[i];
    const previous = analysisResults[i - 1];
    
    if (current.sceneConfidence && current.sceneConfidence >= sceneChangeThreshold) {
      const sceneChange: SceneChange = {
        timestamp: current.frameTimestamp || 0,
        previousScene: previous.scene,
        newScene: current.scene,
        confidence: current.sceneConfidence,
        sceneDescription: `Scene changed from "${previous.scene}" to "${current.scene}" at ${current.frameTimestamp}s`
      };
      
      sceneChanges.push(sceneChange);
    }
  }
  
  return sceneChanges;
}

// Enhanced inventory matching with confidence scoring
async function enhanceProductsWithInventoryMatching(
  detectedProducts: ProductIdentification[],
  userInventory: MultiFrameAnalysisOptions['userInventory'] = [],
  confidenceThreshold: number = 0.7
): Promise<ProductIdentification[]> {
  if (userInventory.length === 0) {
    return detectedProducts;
  }

  const enhancedProducts = await Promise.all(
    detectedProducts.map(async (product) => {
      const inventoryMatches = await findInventoryMatches(product, userInventory);
      const bestMatch = inventoryMatches.find(match => match.confidence >= confidenceThreshold);
      
      if (bestMatch) {
        product.inventoryMatch = bestMatch;
      }
      
      return product;
    })
  );

  return enhancedProducts;
}

// AI-powered inventory matching
async function findInventoryMatches(
  detectedProduct: ProductIdentification,
  userInventory: NonNullable<MultiFrameAnalysisOptions['userInventory']>
): Promise<Array<{ productId: string; confidence: number; title: string; price: string }>> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert at matching detected products with user inventory. 
          Compare the detected product with the user's inventory items and provide confidence scores.
          
          Respond with JSON array in this format: [
            {
              "productId": string,
              "confidence": number (0-1),
              "title": string,
              "price": string,
              "reasoning": string
            }
          ]`
        },
        {
          role: "user",
          content: `Detected product: "${detectedProduct.description}"
          Tags: ${detectedProduct.suggestedTags?.join(', ')}
          Estimated price: ${detectedProduct.estimatedPrice}
          
          User inventory:
          ${userInventory.map(item => 
            `- ID: ${item.id}, Title: "${item.title}", Category: ${item.category}, Type: ${item.productType}, Color: ${item.color}, Style: ${item.style}, Price: ${item.price}`
          ).join('\n')}
          
          Find the best matches with confidence scores based on description, category, type, color, style, and price similarity.`
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content || '{"matches": []}');
    return result.matches || [];
  } catch (error) {
    console.error("Error matching inventory:", error);
    return [];
  }
}

// Legacy function for backward compatibility
export async function analyzeVideoFrame(base64Image: string): Promise<VideoAnalysisResult> {
  return analyzeVideoFrameWithTiming(base64Image, 0, {});
}

// Comprehensive scene-based video analysis with all enhanced features
export async function analyzeVideoWithSceneDetection(
  frames: Array<{ base64Image: string; timestamp: number }>,
  userInventory: MultiFrameAnalysisOptions['userInventory'] = [],
  options: Partial<MultiFrameAnalysisOptions> = {}
): Promise<{
  frameAnalysis: VideoAnalysisResult[];
  sceneChanges: SceneChange[];
  productTimeline: Array<{
    productId: string;
    description: string;
    firstSeenAt: number;
    lastSeenAt: number;
    duration: number;
    inventoryMatch?: {
      productId: string;
      confidence: number;
      title: string;
      price: string;
    };
    scenes: string[];
  }>;
  summary: {
    totalFrames: number;
    totalProducts: number;
    totalSceneChanges: number;
    averageProductsPerFrame: number;
    inventoryMatchRate: number;
  };
}> {
  const {
    maxProductDuration = 10,
    confidenceThreshold = 0.7,
    sceneChangeThreshold = 0.8
  } = options;

  // Perform multi-frame analysis
  const analysisOptions: MultiFrameAnalysisOptions = {
    frameTimestamps: frames.map(f => f.timestamp),
    userInventory,
    confidenceThreshold,
    maxProductDuration,
    sceneChangeThreshold
  };

  const frameAnalysis = await analyzeMultipleFrames(frames, analysisOptions);
  
  // Detect scene boundaries
  const sceneChanges = await detectSceneBoundaries(frameAnalysis, sceneChangeThreshold);
  
  // Build comprehensive product timeline
  const productTimelineMap = new Map<string, {
    productId: string;
    description: string;
    firstSeenAt: number;
    lastSeenAt: number;
    duration: number;
    inventoryMatch?: any;
    scenes: Set<string>;
  }>();

  frameAnalysis.forEach(analysis => {
    analysis.products.forEach(product => {
      const productId = product.productId || `${product.description}_${Date.now()}`;
      
      if (!productTimelineMap.has(productId)) {
        productTimelineMap.set(productId, {
          productId,
          description: product.description,
          firstSeenAt: product.firstSeenAt || analysis.frameTimestamp || 0,
          lastSeenAt: product.lastSeenAt || analysis.frameTimestamp || 0,
          duration: 0,
          inventoryMatch: product.inventoryMatch,
          scenes: new Set([analysis.scene])
        });
      } else {
        const timeline = productTimelineMap.get(productId)!;
        timeline.lastSeenAt = Math.max(timeline.lastSeenAt, product.lastSeenAt || analysis.frameTimestamp || 0);
        timeline.scenes.add(analysis.scene);
        if (product.inventoryMatch && !timeline.inventoryMatch) {
          timeline.inventoryMatch = product.inventoryMatch;
        }
      }
    });
  });

  // Calculate durations and convert to final format
  const productTimeline = Array.from(productTimelineMap.values()).map(timeline => ({
    ...timeline,
    duration: timeline.lastSeenAt - timeline.firstSeenAt,
    scenes: Array.from(timeline.scenes)
  }));

  // Calculate summary statistics
  const totalProducts = productTimeline.length;
  const totalFrames = frameAnalysis.length;
  const totalSceneChanges = sceneChanges.length;
  const averageProductsPerFrame = totalFrames > 0 ? 
    frameAnalysis.reduce((sum, analysis) => sum + analysis.products.length, 0) / totalFrames : 0;
  const inventoryMatches = productTimeline.filter(p => p.inventoryMatch).length;
  const inventoryMatchRate = totalProducts > 0 ? inventoryMatches / totalProducts : 0;

  return {
    frameAnalysis,
    sceneChanges,
    productTimeline,
    summary: {
      totalFrames,
      totalProducts,
      totalSceneChanges,
      averageProductsPerFrame: Math.round(averageProductsPerFrame * 100) / 100,
      inventoryMatchRate: Math.round(inventoryMatchRate * 100) / 100
    }
  };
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
