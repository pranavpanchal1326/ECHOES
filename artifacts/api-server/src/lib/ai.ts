import { openai } from "@workspace/integrations-openai-ai-server";
import { speechToText } from "@workspace/integrations-openai-ai-server/audio";

export async function generateFollowUpQuestion(
  previousResponse: string,
): Promise<string | null> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 100,
      messages: [
        {
          role: "user",
          content: `You are conducting a wisdom interview with an elder.
They just answered: "${previousResponse}"

Generate ONE contextual follow-up question that goes deeper into what they just said.
The question must:
- Reference something specific from their answer
- Go deeper, not sideways
- Sound natural, not clinical
- Be under 25 words

Return ONLY the question. No preamble. No quotation marks.`,
        },
      ],
    });
    return response.choices[0]?.message?.content?.trim() ?? null;
  } catch {
    return null;
  }
}

export async function streamFollowUpQuestion(
  previousResponse: string,
  onToken: (token: string) => void,
): Promise<string | null> {
  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 100,
      stream: true,
      messages: [
        {
          role: "user",
          content: `You are conducting a wisdom interview with an elder.
They just answered: "${previousResponse}"

Generate ONE contextual follow-up question that goes deeper into what they just said.
The question must:
- Reference something specific from their answer
- Go deeper, not sideways
- Sound natural, not clinical
- Be under 25 words

Return ONLY the question. No preamble. No quotation marks.`,
        },
      ],
    });

    let full = "";
    for await (const chunk of stream) {
      const token = chunk.choices[0]?.delta?.content ?? "";
      if (token) {
        full += token;
        onToken(token);
      }
    }
    return full.trim() || null;
  } catch {
    return null;
  }
}

export interface ChapterExtract {
  chapter_key: string;
  content: string;
  source_quote: string;
  title: string;
}

export async function extractWisdomPortrait(
  transcript: string,
  elderName: string,
): Promise<ChapterExtract[]> {
  const response = await openai.chat.completions.create({
    model: "gpt-5.1",
    max_completion_tokens: 8192,
    messages: [
      {
        role: "user",
        content: `Read this interview transcript with ${elderName} and extract wisdom statements.

For each wisdom statement:
1. Write it as a clear, standalone insight (2-3 sentences)
2. Include the specific story or detail from the transcript that generated it — not generalities
3. Assign it to one chapter: formative, adversity, beliefs_revised, love, money_time, regret, legacy
4. Identify the exact quote from the transcript this came from (1-2 sentences, verbatim or close)
5. Give it a short title (4-6 words)

Return JSON array with shape:
[{
  "chapter_key": "adversity",
  "content": "The insight in 2-3 sentences",
  "source_quote": "The exact words they said that generated this",
  "title": "Short chapter title"
}]

Return ONLY the JSON array. No preamble. No explanation.

TRANSCRIPT:
${transcript}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content?.trim() ?? "[]";
  try {
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) return [];
    return JSON.parse(match[0]) as ChapterExtract[];
  } catch {
    return [];
  }
}

export async function generateChatbotResponse(
  elderName: string,
  question: string,
  relevantPassages: string[],
  styleProfile: Record<string, unknown> | null,
): Promise<string> {
  const style = styleProfile
    ? `Style: ${JSON.stringify(styleProfile)}`
    : "Style: direct, human, warm";

  const passagesText = relevantPassages.join("\n\n---\n\n");

  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 512,
    messages: [
      {
        role: "user",
        content: `You are speaking as ${elderName}, drawing only from the following passages from their recorded wisdom portrait. Do not add information they did not say. Do not use general knowledge. Respond in their linguistic style based on this style profile: ${style}.

Keep the response to 3-4 sentences. Be direct. Be human. Sound like them.

PASSAGES:
${passagesText}

QUESTION: ${question}

Return ONLY the response. No "As ${elderName}..." opener. No preamble.
If the passages do not contain relevant information, begin with:
"I never spoke directly about this, but the closest I came to it was..."
Then use the most semantically adjacent passage.`,
      },
    ],
  });

  return (
    response.choices[0]?.message?.content?.trim() ??
    `${elderName} never spoke directly about this.`
  );
}

export async function streamChatbotResponse(
  elderName: string,
  question: string,
  relevantPassages: string[],
  styleProfile: Record<string, unknown> | null,
  onToken: (token: string) => void,
): Promise<string> {
  const style = styleProfile
    ? `Style: ${JSON.stringify(styleProfile)}`
    : "Style: direct, human, warm";

  const passagesText = relevantPassages.join("\n\n---\n\n");

  const stream = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 512,
    stream: true,
    messages: [
      {
        role: "user",
        content: `You are speaking as ${elderName}, drawing only from the following passages from their recorded wisdom portrait. Do not add information they did not say. Do not use general knowledge. Respond in their linguistic style based on this style profile: ${style}.

Keep the response to 3-4 sentences. Be direct. Be human. Sound like them.

PASSAGES:
${passagesText}

QUESTION: ${question}

Return ONLY the response. No "As ${elderName}..." opener. No preamble.
If the passages do not contain relevant information, begin with:
"I never spoke directly about this, but the closest I came to it was..."
Then use the most semantically adjacent passage.`,
      },
    ],
  });

  let full = "";
  for await (const chunk of stream) {
    const token = chunk.choices[0]?.delta?.content ?? "";
    if (token) {
      full += token;
      onToken(token);
    }
  }
  return full || `${elderName} never spoke directly about this.`;
}

export async function extractStyleProfile(
  transcript: string,
  elderName: string,
): Promise<Record<string, unknown>> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 512,
      messages: [
        {
          role: "user",
          content: `Analyze the linguistic style of ${elderName} from this interview transcript.

Return a JSON object:
{
  "tone": "direct|verbose|storytelling|philosophical|laconic",
  "sentenceLength": "short|medium|long",
  "commonPhrases": ["up to 3 recurring phrases or expressions they use"],
  "speaksInMetaphors": true or false,
  "usesHumor": true or false,
  "summary": "One sentence describing their communication style"
}

TRANSCRIPT:
${transcript.substring(0, 3000)}

Return ONLY valid JSON. No preamble.`,
        },
      ],
    });
    const text = response.choices[0]?.message?.content?.trim() ?? "{}";
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return {};
    return JSON.parse(match[0]) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function transcribeAudio(
  audioBuffer: Buffer,
  mimeType: string,
): Promise<string> {
  const format: "wav" | "mp3" | "webm" = mimeType.includes("mp3")
    ? "mp3"
    : mimeType.includes("wav")
      ? "wav"
      : "webm";
  const result = await speechToText(audioBuffer, format);
  return result;
}

export async function generateTextEmbedding(_text: string): Promise<number[]> {
  return [];
}
