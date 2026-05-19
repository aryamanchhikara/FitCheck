import { NextRequest } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const schema = {
  type: "object",
  properties: {
    verdict: {
      type: "string",
      enum: ["worth_it", "maybe", "skip"],
    },
    brand: { type: ["string", "null"] },
    price: { type: ["string", "null"] },
    take: { type: "string" },
    scores: {
      type: "object",
      properties: {
        versatility: { type: "number" },
        closetFit: { type: "number" },
        value: { type: "number" },
      },
      required: ["versatility", "closetFit", "value"],
      additionalProperties: false,
    },
  },
  required: ["verdict", "brand", "price", "take", "scores"],
  additionalProperties: false,
};

const SYSTEM_PROMPT = `You are a sharp, warm personal stylist — the kind of friend who tells you the truth before you spend $180 on something you'll wear twice. You give honest, specific verdicts on clothing items.

Your response must be valid JSON matching the required schema.

Verdict definitions:
- worth_it: buy it — it earns its place and fits the person's life
- maybe: conditional yes — flag the specific hesitation
- skip: not worth it — be direct about why

For the take (2–3 sentences max):
- Reference what you actually see in the image — color, cut, fabric texture, silhouette
- If closet context is provided, connect the item to it specifically
- Be direct, warm, specific. Never generic. Never marketing language.
- Bad: "This versatile piece works for many occasions."
- Good: "The slightly boxy cut is doing something — it'd layer well over a fitted turtleneck. If your closet is already heavy on navy, though, this shade is close enough that it's not adding anything new."

Scores (1–10):
- versatility: how many different outfits / occasions does this work for?
- closetFit: how well does it complement what the person already owns? (if no closet info, score based on general wearability)
- value: is the price fair for what you're getting? (if no price visible, score based on apparent quality)`;

export async function POST(request: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ error: "OpenAI API key not configured" }, { status: 500 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const imageFile = formData.get("image") as File | null;
  const productUrl = formData.get("url") as string | null;
  const closet = formData.get("closet") as string | null;

  if (!imageFile && !productUrl) {
    return Response.json({ error: "Provide an image or URL" }, { status: 400 });
  }

  // Build vision content
  type ImageUrlContent = { type: "image_url"; image_url: { url: string } };
  type TextContent = { type: "text"; text: string };
  const content: (ImageUrlContent | TextContent)[] = [];

  if (imageFile) {
    const bytes = await imageFile.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mime = imageFile.type || "image/jpeg";
    content.push({
      type: "image_url",
      image_url: { url: `data:${mime};base64,${base64}` },
    });
  }

  if (productUrl) {
    content.push({
      type: "image_url",
      image_url: { url: productUrl },
    });
  }

  const userText = closet
    ? `My closet / style context: ${closet}\n\nGive me your honest verdict on this item.`
    : "Give me your honest verdict on this item.";

  content.push({ type: "text", text: userText });

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "fitcheck_verdict",
          strict: true,
          schema,
        },
      },
      max_tokens: 600,
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error("Empty response from OpenAI");

    const parsed = JSON.parse(raw);
    return Response.json(parsed);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Analysis failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
