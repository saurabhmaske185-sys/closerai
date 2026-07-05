import 'dotenv/config';
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import fs from "fs";
import Stripe from "stripe";

async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelayMs: number = 2000
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (error: any) {
      attempt++;
      if (attempt >= maxRetries) {
        throw error;
      }
      const errorString = error ? (error.toString() + " " + JSON.stringify(error, Object.getOwnPropertyNames(error))) : "";
      const isRetriable = 
        errorString.includes("429") || 
        errorString.includes("503") || 
        errorString.includes("quota") || 
        errorString.includes("high demand") ||
        errorString.includes("Service Unavailable") ||
        errorString.includes("UNAVAILABLE") ||
        error.status === 503 ||
        error.status === 429;
      if (!isRetriable) {
        throw error;
      }
      console.warn(`Retry attempt ${attempt} due to API error...`);
      await new Promise(resolve => setTimeout(resolve, baseDelayMs * Math.pow(2, attempt - 1)));
    }
  }
}


// Initialize Firebase Admin
if (!JSON.parse(fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8")).projectId) {
  console.error("Missing VITE_FIREBASE_PROJECT_ID environment variable. Firebase Admin will fail to initialize properly.");
}

if (!getApps().length) {
  initializeApp({
    projectId: JSON.parse(fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8")).projectId,
  });
}
const adminDb = getFirestore(JSON.parse(fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8")).firestoreDatabaseId);

let stripeClient: Stripe | null = null;
function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (key) {
      stripeClient = new Stripe(key);
    }
  }
  return stripeClient as Stripe;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API route for Stripe checkout
  app.post("/api/stripe/create-checkout-session", async (req, res) => {
    try {
      const stripe = getStripe();
      if (!stripe) {
        return res.status(503).json({ error: "Stripe is not configured on this server." });
      }
      
      const { planId, userId, customerEmail } = req.body;
      if (!userId || !planId) {
        return res.status(400).json({ error: "userId and planId are required." });
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "subscription",
        customer_email: customerEmail,
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: `CloserAI ${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan`,
              },
              unit_amount: planId === "pro" ? 4900 : planId === "business" ? 14900 : 0,
              recurring: {
                interval: "month",
              },
            },
            quantity: 1,
          },
        ],
        success_url: `${process.env.APP_URL || 'http://localhost:3000'}/billing?success=true`,
        cancel_url: `${process.env.APP_URL || 'http://localhost:3000'}/billing?canceled=true`,
        client_reference_id: userId,
        metadata: {
          userId,
          planId,
        },
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Stripe error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Stripe create portal session
  app.post("/api/stripe/create-portal-session", async (req, res) => {
    try {
      const stripe = getStripe();
      if (!stripe) {
        return res.status(503).json({ error: "Stripe is not configured." });
      }

      const { customerId } = req.body;
      if (!customerId) return res.status(400).json({ error: "Customer ID is required." });

      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${process.env.APP_URL || 'http://localhost:3000'}/billing`,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Stripe portal error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Initialize Gemini client
  const ai = new GoogleGenAI({ 
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Route for incrementing usage
  app.post("/api/usage/increment", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) return res.status(400).json({ error: 'Missing userId' });
      
      console.log("Usage increment bypassed for user:", userId);
      
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Helper to check and increment usage
  const checkAndIncrementUsage = async (userId: string) => {
    // In AI Studio, firebase-admin without service account credentials will get PERMISSION_DENIED.
    // Tracking usage is disabled for this environment.
    console.log("Usage tracking bypassed for user:", userId);
  };

  // API route for generating email
  app.post("/api/gemini/generate-email", async (req, res) => {
    try {
      const { company, contact, industry, website, tone, goal, instructions, action, userId, notes, currentEmail } = req.body;
      
      await checkAndIncrementUsage(userId);
      
      let prompt = "";

      if (action === "improve" || action === "rewrite" || action === "shorter" || action === "longer" || action === "professional" || action === "friendly") {
         prompt = `
          Edit the following cold email based on the action: ${action}.
          
          Original Company: ${company}
          Original Contact: ${contact}
          Original Industry: ${industry}
          Original Website: ${website}
          Current Email:
          ${currentEmail || 'None provided'}

          Additional Instructions: ${instructions || 'None'}
          
          Keep the output in JSON format with these exact keys:
          "subjectLine": string,
          "emailBody": string,
          "followUpEmail": string,
          "ctaSuggestions": array of strings
          `;
      } else {
        prompt = `
        Generate a highly personalized B2B cold email.
        
        Business: ${company || 'Unknown'}
        Industry: ${industry || 'Unknown'}
        Contact: ${contact || 'Unknown'}
        Website: ${website || 'Unknown'}
        Goal: ${goal || 'Book a discovery meeting'}
        Tone: ${tone || 'Professional'}
        Additional Notes/Context: ${notes || 'None'}
        
        Additional Instructions: ${instructions || 'None'}

        Include a compelling Subject Line at the top.
        Then the Email Body.
        Then a short Follow-up Email.
        Then 3 CTA Suggestions.
        
        Return the output in JSON format with these exact keys:
        "subjectLine": string,
        "emailBody": string,
        "followUpEmail": string,
        "ctaSuggestions": array of strings
        `;
      }

      const response = await withRetry(() => ai.models.generateContentStream({
        model: "gemini-flash-lite-latest",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subjectLine: { type: Type.STRING },
              emailBody: { type: Type.STRING },
              followUpEmail: { type: Type.STRING },
              ctaSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["subjectLine", "emailBody", "followUpEmail", "ctaSuggestions"]
          }
        }
      }));

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      for await (const chunk of response) {
        if (chunk.text) {
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error: any) {
      console.error('Error generating email:', error);
      res.status(500).json({ error: error.message || 'An error occurred' });
    }
  });

  // API route for company analysis
  app.post("/api/gemini/analyze-company", async (req, res) => {
    try {
      const { company, website, industry, country, size, revenue, userId } = req.body;
      
      await checkAndIncrementUsage(userId);
      
      const prompt = `
        Perform a comprehensive business analysis of the following company for a B2B sales strategy.
        
        Company: ${company || 'Unknown'}
        Website: ${website || 'Unknown'}
        Industry: ${industry || 'Unknown'}
        Country: ${country || 'Unknown'}
        Size: ${size || 'Unknown'}
        Revenue: ${revenue || 'Unknown'}
        
        Based on the provided information and your knowledge of this company and industry, provide a detailed analysis formatted as JSON.
      `;

      const response = await withRetry(() => ai.models.generateContentStream({
        model: "gemini-flash-lite-latest",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              products: { type: Type.ARRAY, items: { type: Type.STRING } },
              targetCustomers: { type: Type.ARRAY, items: { type: Type.STRING } },
              painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              growthOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
              salesOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
              objections: { type: Type.ARRAY, items: { type: Type.STRING } },
              pitch: { type: Type.STRING },
              recommendations: {
                type: Type.OBJECT,
                properties: {
                  bestTone: { type: Type.STRING },
                  bestTime: { type: Type.STRING },
                  decisionMakers: { type: Type.ARRAY, items: { type: Type.STRING } },
                  linkedinStrategy: { type: Type.STRING },
                  callScript: { type: Type.STRING },
                  personalizationIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
                  nextBestAction: { type: Type.STRING }
                },
                required: ["bestTone", "bestTime", "decisionMakers", "linkedinStrategy", "callScript", "personalizationIdeas", "nextBestAction"]
              }
            },
            required: ["summary", "products", "targetCustomers", "painPoints", "growthOpportunities", "salesOpportunities", "objections", "pitch", "recommendations"]
          }
        }
      }));

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      for await (const chunk of response) {
        if (chunk.text) {
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error: any) {
      console.error('Error analyzing company:', error);
      res.status(500).json({ error: error.message || 'An error occurred' });
    }
  });

  // API route for generating single campaign email (non-streaming)
  app.post("/api/gemini/generate-campaign-email-single", async (req, res) => {
    try {
      const { company, contact, industry, website, tone, goal, targetAudience, cta, userId } = req.body;
      
      await checkAndIncrementUsage(userId);
      
      const prompt = `
        Generate a highly personalized B2B cold email sequence for a campaign.
        
        Target Audience: ${targetAudience || 'General'}
        Business: ${company || 'Unknown'}
        Industry: ${industry || 'Unknown'}
        Contact: ${contact || 'Unknown'}
        Website: ${website || 'Unknown'}
        Goal: ${goal || 'Book a discovery meeting'}
        Tone: ${tone || 'Professional'}
        Call to Action (CTA): ${cta || 'None'}
        
        Include:
        1. A compelling Subject Line.
        2. The Personalized Cold Email Body.
        3. 3 Follow-up Emails.
        
        Return the output in JSON format with these exact keys:
        "subjectLine": string,
        "emailBody": string,
        "followUps": array of strings (exactly 3 strings)
        `;

      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-flash-lite-latest",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subjectLine: { type: Type.STRING },
              emailBody: { type: Type.STRING },
              followUps: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["subjectLine", "emailBody", "followUps"]
          }
        }
      }));

      let text = response.text;
      if (!text) throw new Error("Empty response from AI");
      
      // Strip markdown code blocks if Gemini returned them despite responseMimeType
      text = text.replace(/^```(json)?\n?/i, '').replace(/\n?```$/i, '').trim();
      
      const parsed = JSON.parse(text);
      res.json(parsed);
    } catch (error: any) {
      console.error('Error generating campaign email:', error);
      res.status(500).json({ error: error.message || 'An error occurred' });
    }
  });

  // Catch-all for API routes to prevent Vite SPA fallback from serving HTML
  app.all('/api/*', (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.path}` });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global error handler to ensure JSON responses for API routes
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Global Error Handler caught:", err);
    if (req.path.startsWith('/api/')) {
      res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
    } else {
      next(err);
    }
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
