
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { MenuItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartAssistantResponse = async (
  prompt: string, 
  menu: MenuItem[], 
  onAddToCart: (item: MenuItem) => void
) => {
  const addToCartFunctionDeclaration: FunctionDeclaration = {
    name: 'add_to_cart',
    parameters: {
      type: Type.OBJECT,
      description: 'Add a menu item to the customer\'s shopping cart.',
      properties: {
        item_id: {
          type: Type.STRING,
          description: 'The ID of the menu item to add.',
        },
        quantity: {
          type: Type.NUMBER,
          description: 'The number of items to add.',
        }
      },
      required: ['item_id', 'quantity'],
    },
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: `You are a helpful, witty, and knowledgeable AI waiter for "OrderNow 2.0". 
      The current menu is: ${JSON.stringify(menu.map(m => ({ id: m.id, name: m.name, price: m.price, veg: m.isVeg, desc: m.description })))}.
      Assist the user with recommendations, allergen info, and adding items to their cart. 
      If they want to order something, use the add_to_cart function.
      Always be polite and suggest pairings if appropriate.`,
      tools: [{ functionDeclarations: [addToCartFunctionDeclaration] }],
    },
  });

  if (response.functionCalls) {
    for (const fc of response.functionCalls) {
      if (fc.name === 'add_to_cart') {
        const item = menu.find(m => m.id === fc.args.item_id);
        if (item) {
          onAddToCart(item);
          return `I've added the ${item.name} to your cart! Anything else?`;
        }
      }
    }
  }

  return response.text;
};
