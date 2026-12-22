import { modulePrompts, validModules, type GenerateOptions, type ModuleId } from "@/lib/prompt";

export const runtime = "edge";

type RequestBody = {
  module?: unknown;
  prompt?: unknown;
  options?: GenerateOptions;
  language?: string;
  tone?: string;
  platform?: string;
};

function demoResult(module: ModuleId, prompt: string, options: GenerateOptions) {
  const request = prompt.trim() || "your idea";
  switch (module) {
    case "code":
      return `// Demo starter for: ${request}\n// Replace this scaffold with your preferred framework and requirements.\n\nexport default function App() {\n  return (\n    <main>\n      <h1>${request.replace(/[<>]/g, "")}</h1>\n      <p>Your project starts here.</p>\n    </main>\n  );\n}`;
    case "video":
      return `VIDEO SCRIPT\n${request}\n\nVOICEOVER\n“Every great story begins with a simple idea. Today, we explore ${request} and the possibilities it opens up.”\n\nSTOCK FOOTAGE KEYWORDS\n${request.split(/\s+/).slice(0, 5).join(", ")}, cinematic close-up, atmospheric wide shot, hands at work\n\nSUBTITLES (.SRT)\n1\n00:00:00,000 --> 00:00:04,000\nEvery great story begins with a simple idea.\n\n2\n00:00:04,000 --> 00:00:08,000\nToday, we explore ${request}.\n\n3\n00:00:08,000 --> 00:00:12,000\nDiscover the possibilities it opens up.`;
    case "image":
      return `Cinematic editorial illustration of ${request}, intentional composition, rich atmospheric lighting, refined details, balanced negative space, premium art direction, high resolution`;
    case "copy":
      return `Introducing ${request} — made for the moments that matter. Discover a thoughtful new way to get more from every day.\n\n${options.tone ? `Tone: ${options.tone}. ` : ""}${options.language ? `Language: ${options.language}.` : ""}\n\nReady to get started? Take the next step today.`;
    case "social":
      return `A fresh take on ${request} ✨\n\nSmall ideas can make a big difference. Here's to discovering what's possible and sharing the journey with you.\n\n      #${request.split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, "") || "Inspiration"} #CreateAndShare #Ainpzr\n\nPlatform: ${options.platform || "social media"}`;
    case "affiliate":
      return `Campaign brief for: ${request}\n\nLead with a genuine benefit, explain who this is for, and include a clear disclosure that your link may earn a commission. Add UTM tags to measure the source, medium, and campaign.`;
    case "store":
      return `Digital product concept: ${request}\n\nDeliverable: a practical downloadable guide or template.\nValue proposition: help customers move from idea to action with a clear, reusable resource.\nSuggested listing: “A practical, ready-to-use resource for ${request}.”`;
    case "voice":
      return `VOICE SCRIPT\nWelcome. In this episode, we're exploring ${request}. Let's make it practical, approachable, and easy to put into action.\n\nBACKGROUND MUSIC PROMPT\nWarm ambient piano, gentle textures, soft pulse, calm and optimistic, no vocals.\n\nPODCAST OUTLINE\n1. Welcome and introduce the topic\n2. Share the key idea behind ${request}\n3. Offer one actionable example\n4. Recap and close`;
  }
}

export async function POST(request: Request) {
  let body: RequestBody;
  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (typeof body.prompt !== "string" || !body.prompt.trim()) {
    return Response.json({ error: "A non-empty prompt is required." }, { status: 400 });
  }
  if (typeof body.module !== "string" || !validModules.includes(body.module as ModuleId)) {
    return Response.json({ error: "Choose a supported module." }, { status: 400 });
  }
  const module = body.module as ModuleId;
  const options = {
    language: body.options?.language ?? body.language,
    tone: body.options?.tone ?? body.tone,
    platform: body.options?.platform ?? body.platform,
  };
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return Response.json({ result: demoResult(module, body.prompt, options), module, demo: true });
  }

  try {
    const completion = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        messages: [
          { role: "system", content: `${modulePrompts[module]}\nLanguage: ${options.language || "English"}. Tone: ${options.tone || "clear and helpful"}. Platform: ${options.platform || "not specified"}.` },
          { role: "user", content: body.prompt },
        ],
      }),
    });
    if (!completion.ok) {
      return Response.json({ error: `AI provider request failed (${completion.status}).` }, { status: 502 });
    }
    const data = (await completion.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const result = data.choices?.[0]?.message?.content?.trim();
    if (!result) return Response.json({ error: "AI provider returned an empty response." }, { status: 502 });
    return Response.json({ result, module, demo: false });
  } catch {
    return Response.json({ error: "AI provider could not be reached. Please try again." }, { status: 502 });
  }
}
