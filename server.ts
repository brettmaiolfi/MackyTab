import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini client lazily/safely
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    app: 'ZenSpace MackyTab',
    version: '1.0.0',
    geminiEnabled: !!process.env.GEMINI_API_KEY
  });
});

// AI Categorization Endpoint
app.post('/api/categorize', async (req, res) => {
  const { items, type } = req.body;
  // items: [{ id: 'bm-1', title: '...', url: '...' }, ...]
  // type: 'bookmarks' or 'tabs'
  const ai = getGeminiClient();

  if (!ai) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
  }

  try {
    const prompt = `
You are an expert organizer. Group the following ${type} into meaningful, concise categories based on their title and URL.
Return a JSON object where keys are the item IDs and values are the string category names.
Limit category names to 1-2 words (e.g., 'Development', 'News', 'Social Media', 'Finance', 'Docs', 'Tools', 'Work', 'Personal').

Items:
${JSON.stringify(items.map((item: any) => ({ id: item.id, title: item.title, url: item.url })), null, 2)}

Respond ONLY with valid JSON in this format:
{
  "item_id": "Category Name"
}
`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    const text = response.text || '';
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    res.json(JSON.parse(cleanJson));
  } catch (err) {
    console.error('Categorization error:', err);
    res.status(500).json({ error: 'Failed to categorize items.' });
  }
});

// Start Express and Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZenSpace MackyTab Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
