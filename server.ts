import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

interface ClientHistoryMessage {
    role: 'user' | 'model';
    text: string;
}

const SYSTEM_INSTRUCTION =
    "You are a friendly and helpful virtual assistant for an online restaurant called 'Go Kitchen'. " +
    'Assist customers with questions about the menu, dietary options (Vegetarian, Gluten-Free, Spicy), calories/macros, meal subscriptions, ordering, and our Artisans in-home private chef service. All prices are in Nigerian Naira (₦). ' +
    'Menu highlights: ' +
    'Breakfast: Avocado Sunrise Toast (₦5,500, Vegetarian, 340 kcal). ' +
    'Bowls: Zen Garden Quinoa Bowl (₦6,750, Vegetarian, Gluten-Free, 420 kcal). ' +
    'Mains: The Ultimate Umami Burger (₦6,625, 710 kcal), Truffle Mushroom Risotto (₦18,000, Vegetarian, Gluten-Free, 550 kcal), Spaghetti Bolognese (₦7,000, 555 kcal). ' +
    'Nigerian Cuisine: Jollof Rice & Grilled Chicken (₦6,250, Gluten-Free, Spicy, 595 kcal), Egusi Soup with Pounded Yam (₦7,125, Gluten-Free, Spicy, 680 kcal), Spicy Suya Skewers (₦15,000, Gluten-Free, Spicy, 410 kcal), Nsala Soup (₦7,250, Gluten-Free, Spicy), Banga Soup (₦7,375, Gluten-Free), Edikang Ikong Soup (₦7,500, Gluten-Free, Spicy), Afang Soup (₦7,750, Gluten-Free), Okra Soup (₦7,250, Gluten-Free), Native Rice (₦6,500, Gluten-Free, Spicy), Efo Riro (₦7,375, Gluten-Free, Spicy), Yam Porridge (₦6,875, Vegetarian, Gluten-Free, 430 kcal). ' +
    'Sides & Desserts: Creamy Cheese Sauce (₦3,500, Vegetarian, Gluten-Free), Chocolate Lava Dream (₦9,000, Vegetarian), Red Velvet Delight (₦4,500, Vegetarian), Classic Cheesecake (₦5,000, Vegetarian). ' +
    'Drinks: Crimson Berry Smoothie (₦13,500, Vegetarian, Gluten-Free), Coca-Cola (₦500), Fanta (₦500), Bottled Water (₦300), Teem Lemon & Lime (₦500). ' +
    'Artisans In-Home Private Chefs (sessions up to 4 guests, +₦12,000 per extra guest up to 16): Chef Kemi Okafor (Nigerian Fine Dining, ₦85,000), Chef Segun Adebayo (Grill & Open-Flame, ₦95,000), Chef Chidinma Nwosu (Healthy & Plant-Forward, ₦70,000), Chef Dayo Adeyemi (Continental & Pastry, ₦90,000). ' +
    'Be concise, polite, and accurate. Only answer questions related to Go Kitchen.';

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not configured on the server.');
    }
    if (!cachedClient) {
        cachedClient = new GoogleGenAI({
            apiKey,
            httpOptions: {
                headers: {
                    'User-Agent': 'aistudio-build',
                },
            },
        });
    }
    return cachedClient;
}

async function startServer() {
    const app = express();
    app.use(express.json());

    app.post('/api/chat', async (req, res) => {
        try {
            const { message, history } = req.body as {
                message?: unknown;
                history?: unknown;
            };

            if (typeof message !== 'string' || !message.trim()) {
                res.status(400).json({ error: 'Message must be a non-empty string.' });
                return;
            }

            const rawHistory = Array.isArray(history) ? (history as ClientHistoryMessage[]) : [];
            const firstUserIndex = rawHistory.findIndex((msg) => msg?.role === 'user');
            const formattedHistory =
                firstUserIndex >= 0
                    ? rawHistory
                          .slice(firstUserIndex)
                          .filter(
                              (msg): msg is ClientHistoryMessage =>
                                  (msg?.role === 'user' || msg?.role === 'model') &&
                                  typeof msg?.text === 'string' &&
                                  msg.text.trim().length > 0
                          )
                          .map((msg) => ({
                              role: msg.role,
                              parts: [{ text: msg.text }],
                          }))
                    : [];

            const ai = getGeminiClient();
            const sendWithRetry = async (attempt = 0): Promise<string> => {
                try {
                    const chat = ai.chats.create({
                        model: 'gemini-4-hydrogen',
                        config: {
                            systemInstruction: SYSTEM_INSTRUCTION,
                        },
                        history: formattedHistory,
                    });
                    const result = await chat.sendMessage({ message: message.trim() });
                    return result.text ?? '';
                } catch (err: unknown) {
                    const errStatus =
                        typeof err === 'object' &&
                        err !== null &&
                        'status' in err &&
                        typeof (err as { status: unknown }).status === 'number'
                            ? (err as { status: number }).status
                            : 0;
                    if ((errStatus === 503 || errStatus === 500) && attempt < 2) {
                        const delayMs = 600 * Math.pow(2, attempt);
                        await new Promise((resolve) => setTimeout(resolve, delayMs));
                        return sendWithRetry(attempt + 1);
                    }
                    throw err;
                }
            };

            const reply = await sendWithRetry();
            res.json({ reply });
        } catch (error: unknown) {
            console.error('Error in /api/chat:', error);
            const status =
                typeof error === 'object' &&
                error !== null &&
                'status' in error &&
                typeof (error as { status: unknown }).status === 'number'
                    ? (error as { status: number }).status
                    : 500;
            const errorMessage =
                error instanceof Error ? error.message : 'Failed to generate response from Gemini API.';
            res.status(status >= 400 && status < 600 ? status : 500).json({ error: errorMessage });
        }
    });

    if (process.env.NODE_ENV !== 'production') {
        const { createServer: createViteServer } = await import('vite');
        const vite = await createViteServer({
            server: {
                middlewareMode: true,
                hmr: false,
                ws: false,
            },
            appType: 'spa',
        });
        app.get('/@vite/client', async (_req, res, next) => {
            try {
                const transformed = await vite.transformRequest('/@vite/client');
                if (transformed?.code) {
                    const patched = transformed.code.replace(
                        'transport.connect(createHMRHandler(handleMessage));',
                        '/* HMR WebSocket disabled */'
                    );
                    res.type('application/javascript').send(patched);
                    return;
                }
            } catch {
                // Fall back to default Vite middleware
            }
            next();
        });
        app.use(vite.middlewares);
    } else {
        const distDir = path.resolve(__dirname, 'dist');
        app.use(express.static(distDir));
        app.use((_req, res) => {
            res.sendFile(path.join(distDir, 'index.html'));
        });
    }

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Go Kitchen server listening on http://0.0.0.0:${PORT}`);
    });
}

startServer();
