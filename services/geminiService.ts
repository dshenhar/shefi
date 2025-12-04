import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Recipe, RecipePreferences } from "../types";

const recipeSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "שם המתכון בעברית" },
      description: { type: Type.STRING, description: "תיאור קצר ומגרה של המנה" },
      imagePromptEn: { type: Type.STRING, description: "A detailed visual description of the dish in English, suitable for an AI image generator." },
      ingredients: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING },
        description: "רשימת מצרכים כולל כמויות"
      },
      instructions: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING },
        description: "שלבי ההכנה צעד אחר צעד"
      },
      prepTime: { type: Type.STRING, description: "זמן הכנה" },
      difficulty: { type: Type.STRING, enum: ["קל", "בינוני", "קשה"] },
      mealSize: { type: Type.STRING, enum: ["ארוחה קטנה", "ארוחה גדולה", "נשנוש"], description: "גודל הארוחה" },
      healthTag: { type: Type.STRING, enum: ["בריא", "מפנק", "מאוזן"], description: "האם זה בריא או מושחת?" },
      kidFriendly: { type: Type.BOOLEAN, description: "האם מתאים לילדים?" },
      isVegan: { type: Type.BOOLEAN, description: "האם המנה טבעונית?" },
      isVegetarian: { type: Type.BOOLEAN, description: "האם המנה צמחונית?" },
      matchScore: { type: Type.INTEGER, description: "ציון התאמה מ-0 עד 100" },
      calories: { type: Type.INTEGER },
      tags: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ["title", "description", "imagePromptEn", "ingredients", "instructions", "prepTime", "difficulty", "mealSize", "healthTag", "kidFriendly", "isVegan", "isVegetarian", "matchScore"]
  }
};

export const generateRecipes = async (ingredients: string[], preferences: RecipePreferences): Promise<Recipe[]> => {
  if (ingredients.length === 0) return [];
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let preferencesPrompt = "";
  if (preferences.difficulty) preferencesPrompt += `- דרגת קושי: ${preferences.difficulty}\n`;
  if (preferences.mealSize) preferencesPrompt += `- גודל ארוחה: ${preferences.mealSize}\n`;
  if (preferences.isVegetarian) preferencesPrompt += `- צמחוני: כן\n`;
  if (preferences.isVegan) preferencesPrompt += `- טבעוני: כן\n`;
  if (preferences.kidFriendly) preferencesPrompt += `- מתאים לילדים: כן\n`;
  if (preferences.isHealthy) preferencesPrompt += `- בריא: כן\n`;

  const prompt = `
    אני מחפש מתכונים ישראליים או עולמיים פופולריים (כמו שמוצאים בגוגל) שאפשר להכין עם המצרכים הבאים: ${ingredients.join(", ")}.
    העדפות המשתמש (חובה להתחשב בהן):
    ${preferencesPrompt}
    אנא הצע 3 מתכונים יצירתיים ומדויקים.
    עבור כל מתכון ציין את כל הפרטים הנדרשים בסכמה.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
        systemInstruction: "אתה שף ישראלי מומחה בשם שפי. אתה מכיר את כל המתכונים ברשת ויודע להתאים אותם למצרכים שיש בבית."
      }
    });
    const rawRecipes = JSON.parse(response.text || "[]");
    return rawRecipes.map((r: any, index: number) => ({
      ...r,
      id: `gen_${Date.now()}_${index}`,
      imageUrl: `https://image.pollinations.ai/prompt/${encodeURIComponent(r.imagePromptEn || r.title)}?nologo=true&width=800&height=600&seed=${index}`,
      isFavorite: false,
      comments: []
    }));
  } catch (error) {
    console.error("Error generating recipes:", error);
    throw new Error("לא הצלחנו לייצר מתכונים כרגע.");
  }
};

export const regenerateRecipeWithoutIngredients = async (originalRecipe: Recipe, missingIngredients: string): Promise<Recipe> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const singleRecipeSchema: Schema = {
    type: Type.OBJECT,
    properties: recipeSchema.items!.properties,
    required: recipeSchema.items!.required
  };

  const prompt = `
    המשתמש רוצה להכין את המנה "${originalRecipe.title}" אבל חסרים לו המצרכים הבאים: "${missingIngredients}".
    אנא צור גרסה חדשה ומתוקנת של המתכון ללא המצרכים החסרים (מצא תחליפים או שנה את המתכון בהתאם).
    שמור על אותו סגנון.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: singleRecipeSchema,
        systemInstruction: "אתה שף יצירתי שמוצא פתרונות למצרכים חסרים."
      }
    });
    const newRecipeData = JSON.parse(response.text || "{}");
    return {
      ...newRecipeData,
      id: `mod_${Date.now()}`,
      imageUrl: `https://image.pollinations.ai/prompt/${encodeURIComponent(newRecipeData.imagePromptEn || newRecipeData.title)}?nologo=true&width=800&height=600&seed=${Date.now()}`,
      isFavorite: false,
      comments: originalRecipe.comments
    };
  } catch (error) {
    console.error("Error modifying recipe:", error);
    throw new Error("לא הצלחתי למצוא תחליף כרגע.");
  }
};

export const findYoutubeVideoForRecipe = async (recipeTitle: string): Promise<string | undefined> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Find a youtube video link that shows how to cook: ${recipeTitle}. Return ONLY the URL.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      for (const chunk of chunks) {
        if (chunk.web?.uri && chunk.web.uri.includes("youtube.com/watch")) {
            const url = chunk.web.uri;
            const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
            const match = url.match(regExp);
            return (match && match[2].length === 11) ? match[2] : undefined;
        }
      }
    }
    return undefined;
  } catch (error) {
    console.error("Error finding video:", error);
    return undefined;
  }
};

export const generateVideoForRecipe = async (recipeTitle: string, promptEn: string): Promise<string | undefined> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `Cinematic cooking shot of ${promptEn || recipeTitle}, 4k, delicious food photography, slow motion`,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
    });
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({operation: operation});
    }
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (downloadLink) {
        return `${downloadLink}&key=${process.env.API_KEY}`;
    }
    return undefined;
  } catch (error) {
    console.error("Video generation error:", error);
    throw error;
  }
};

export const chatWithShefi = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: `
          קוראים לך שפי (Shefi). אתה עוזר בישול אישי וחברותי מישראל.
          תפקידך לענות על שאלות בנושאי בישול, המרות מידה, תחליפים למצרכים, וטיפים למטבח.
          ענה תמיד בעברית, בגובה העיניים, בצורה נעימה ורגועה.
        `
      },
      history: history
    });
    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "אופס, הייתה לי בעיה להבין את השאלה. אפשר לנסות שוב?";
  }
};