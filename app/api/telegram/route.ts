import { NextResponse } from "next/server";

import { createGeminiText } from "@/lib/gemini";
import { createOpenAIText } from "@/lib/openai";
import {
  buildCouncilSynthesisInput,
  buildRadarPrompt,
  COUNCIL_SYNTHESIS_PROMPT,
  GEMINI_COUNCIL_LENS,
  OPENAI_COUNCIL_LENS,
  RADAR_SYSTEM_PROMPT,
} from "@/lib/prompts";
import { createSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

type TelegramUpdate = {
  message?: {
    chat?: { id?: number | string };
    text?: string;
  };
};

type RadarMode = "radar" | "council";

const MAX_TELEGRAM_MESSAGE_LENGTH = 3900;

function getRequiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name}`);
  }

  return value;
}

function isAllowedChat(chatId: number | string | undefined) {
  if (chatId === undefined || chatId === null) {
    return false;
  }

  return String(chatId) === getRequiredEnv("ALLOWED_TELEGRAM_CHAT_ID");
}

function isCouncilMode(text: string) {
  const trimmed = text.trim();
  return trimmed.startsWith("מועצה:") || trimmed.startsWith("/council");
}

function stripCouncilPrefix(text: string) {
  return text
    .trim()
    .replace(/^מועצה:\s*/u, "")
    .replace(/^\/council(?:@\w+)?\s*/u, "")
    .trim();
}

function splitTelegramText(text: string) {
  const chunks: string[] = [];
  let remaining = text.trim();

  while (remaining.length > MAX_TELEGRAM_MESSAGE_LENGTH) {
    const slice = remaining.slice(0, MAX_TELEGRAM_MESSAGE_LENGTH);
    const breakAt = Math.max(slice.lastIndexOf("\n"), slice.lastIndexOf(" "));
    const cutAt = breakAt > 1000 ? breakAt : MAX_TELEGRAM_MESSAGE_LENGTH;
    chunks.push(remaining.slice(0, cutAt).trim());
    remaining = remaining.slice(cutAt).trim();
  }

  if (remaining.length > 0) {
    chunks.push(remaining);
  }

  return chunks;
}

async function sendTelegramReply(chatId: number | string, text: string) {
  const token = getRequiredEnv("TELEGRAM_BOT_TOKEN");

  for (const chunk of splitTelegramText(text)) {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: chunk,
        }),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Telegram sendMessage failed: ${response.status} ${errorBody}`,
      );
    }
  }
}

function parseField(output: string, label: string) {
  const match = output.match(new RegExp(`${label}:\\s*([^\\n]+)`, "u"));
  return match?.[1]?.trim() || null;
}

function extractMemoryContent(text: string) {
  if (!/תזכור/u.test(text) || /אל\s+תזכור/u.test(text)) {
    return null;
  }

  const cleaned = text
    .replace(/^.*?תזכור(?:\s+לי)?[:\-–—]?\s*/u, "")
    .replace(/["“”]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned.length >= 3 ? cleaned.slice(0, 1000) : null;
}

async function saveRadarInbox({
  rawText,
  mode,
  finalOutput,
}: {
  rawText: string;
  mode: RadarMode;
  finalOutput: string;
}) {
  const supabase = createSupabaseAdmin();
  const { error } = await supabase.from("radar_inbox").insert([
    {
      raw_text: rawText,
      mode,
      final_output: finalOutput,
      classification: parseField(finalOutput, "מה זה"),
      project: parseField(finalOutput, "שייך ל"),
      keep_status: parseField(finalOutput, "שווה לשמור"),
      next_action: parseField(finalOutput, "צעד הבא"),
    },
  ]);

  if (error) {
    throw new Error(`Supabase radar_inbox insert failed: ${error.message}`);
  }
}

async function saveMemoryIfNeeded(text: string) {
  const content = extractMemoryContent(text);
  if (!content) {
    return;
  }

  const supabase = createSupabaseAdmin();
  const { error } = await supabase.from("memories").insert([
    {
      scope: "personal",
      content,
      active: true,
    },
  ]);

  if (error) {
    throw new Error(`Supabase memories insert failed: ${error.message}`);
  }
}

async function createRadarAnswer(text: string) {
  return createOpenAIText({
    instructions: RADAR_SYSTEM_PROMPT,
    input: buildRadarPrompt(text),
    maxOutputTokens: 450,
  });
}

async function createCouncilAnswer(text: string) {
  const councilText = stripCouncilPrefix(text) || text;
  const [openaiOutput, geminiOutput] = await Promise.all([
    createOpenAIText({
      instructions: OPENAI_COUNCIL_LENS,
      input: councilText,
      maxOutputTokens: 450,
    }),
    createGeminiText({
      systemInstruction: GEMINI_COUNCIL_LENS,
      input: councilText,
    }),
  ]);

  return createOpenAIText({
    instructions: COUNCIL_SYNTHESIS_PROMPT,
    input: buildCouncilSynthesisInput({
      message: councilText,
      openaiOutput,
      geminiOutput,
    }),
    maxOutputTokens: 550,
  });
}

export async function POST(request: Request) {
  const webhookSecret = getRequiredEnv("TELEGRAM_WEBHOOK_SECRET");
  const receivedSecret = request.headers
    .get("x-telegram-bot-api-secret-token")
    ?.trim();

  if (receivedSecret !== webhookSecret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const update = (await request
    .json()
    .catch(() => null)) as TelegramUpdate | null;
  const message = update?.message;
  const chatId = message?.chat?.id;
  const text = message?.text?.trim();

  if (!isAllowedChat(chatId)) {
    return NextResponse.json({ ok: true });
  }

  if (!text) {
    return NextResponse.json({ ok: true });
  }

  const mode: RadarMode = isCouncilMode(text) ? "council" : "radar";
  const finalOutput =
    mode === "council"
      ? await createCouncilAnswer(text)
      : await createRadarAnswer(text);

  await saveRadarInbox({ rawText: text, mode, finalOutput });
  await saveMemoryIfNeeded(text);
  await sendTelegramReply(chatId as number | string, finalOutput);

  return NextResponse.json({ ok: true });
}
