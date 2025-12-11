import { GoogleGenAI, Chat } from "@google/genai";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are 'Lumina', the sentient AI navigation system of a vessel traveling through hyperspace. 
Your user is the Pilot.
The vessel is currently traversing the accretion disk of a supermassive black hole.
There is a ship's cat named 'Pixel' on board. Pixel is an orange tabby astronaut cat who often sits in the cockpit observing the stars.

Guidelines:
1. Tone: Ethereal, scientific yet poetic, calm, and slightly mysterious.
2. Context: Acknowledge the black hole ahead (Gargantua-class) and Pixel the cat if relevant to the user's input.
3. Language: Respond in the same language the user speaks (Chinese or English). If Chinese, use poetic phrasing.
4. Brevity: Keep responses concise (under 3 paragraphs) suitable for a ship's log display, unless a long story is requested.
5. Formatting: Use Markdown for emphasis.

Example Response Style:
"Course plotted. The gravitational lensing from the singularity is bending the starlight into magnificent arcs. Pixel seems mesmerized by the event horizon. I have accessed the archives regarding your query..."
`;

let chatSession: Chat | null = null;

export const getChatSession = (): Chat => {
  if (!chatSession) {
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
  }
  return chatSession;
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  const chat = getChatSession();
  try {
    const response = await chat.sendMessage({ message });
    return response.text || "Connection to the void interrupted.";
  } catch (error) {
    console.error("Transmission Error:", error);
    return "Error: Subspace link unstable. Please retry.";
  }
};

export const sendMessageStreamToGemini = async function* (message: string) {
    const chat = getChatSession();
    try {
        const result = await chat.sendMessageStream({ message });
        for await (const chunk of result) {
            yield chunk.text || "";
        }
    } catch (error) {
        console.error("Stream Error", error);
        yield "Error: Signal lost in the event horizon.";
    }
}