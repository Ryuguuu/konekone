import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEMO_USER_ID } from "@/lib/constants";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { message, sessionId } = body;

  if (!message?.trim()) {
    return NextResponse.json({ error: "メッセージを入力してください" }, { status: 400 });
  }

  // セッション取得または作成
  let session;
  if (sessionId) {
    session = await prisma.chatSession.findUnique({
      where: { id: sessionId },
      include: { messages: { orderBy: { createdAt: "asc" }, take: 20 } },
    });
  }

  if (!session) {
    session = await prisma.chatSession.create({
      data: {
        userId: DEMO_USER_ID,
        title: message.slice(0, 30) + (message.length > 30 ? "..." : ""),
      },
      include: { messages: true },
    });
  }

  // ナレッジベースから関連記事を検索
  const relevantArticles = await prisma.article.findMany({
    where: {
      published: true,
      OR: [
        { title: { contains: message } },
        { content: { contains: message } },
        { summary: { contains: message } },
      ],
    },
    select: { id: true, title: true, summary: true, content: true },
    take: 3,
  });

  const knowledgeContext = relevantArticles.length > 0
    ? relevantArticles
        .map((a) => `【${a.title}】\n${a.summary || a.content.slice(0, 500)}`)
        .join("\n\n---\n\n")
    : "（関連する記事が見つかりませんでした）";

  const systemPrompt = `あなたは「こねこね」という社内ナレッジ共有サービスのAIアシスタントです。
社内の知識を分かりやすく、親切に教えることが仕事です。
15歳から80歳まで幅広い年齢の社員が使うため、誰でも理解できるよう丁寧に説明してください。
専門用語を使う場合は必ず説明を加えてください。

以下は社内ナレッジベースの関連情報です：
${knowledgeContext}

この情報を参考に、質問に答えてください。
情報がない場合は「社内ナレッジには記載がありませんが、一般的には...」と前置きして回答してください。
回答は簡潔で分かりやすく、必要に応じて箇条書きを使用してください。`;

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: systemPrompt },
    ...(session.messages || []).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: message },
  ];

  let assistantMessage = "";

  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your-openai-api-key-here") {
    assistantMessage = generateMockResponse(message, relevantArticles);
  } else {
    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages,
        max_tokens: 1000,
        temperature: 0.7,
      });
      assistantMessage = completion.choices[0]?.message?.content || "回答を生成できませんでした。";
    } catch {
      assistantMessage = generateMockResponse(message, relevantArticles);
    }
  }

  // メッセージを保存
  await prisma.chatMessage.create({
    data: { role: "user", content: message, sessionId: session.id },
  });
  const savedResponse = await prisma.chatMessage.create({
    data: { role: "assistant", content: assistantMessage, sessionId: session.id },
  });

  await prisma.chatSession.update({
    where: { id: session.id },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json({
    message: assistantMessage,
    sessionId: session.id,
    messageId: savedResponse.id,
    relevantArticles: relevantArticles.map((a) => ({ id: a.id, title: a.title })),
  });
}

function generateMockResponse(
  message: string,
  articles: Array<{ id: string; title: string; summary: string | null; content: string }>
): string {
  if (articles.length > 0) {
    return `社内ナレッジから関連情報を見つけました！\n\n${articles
      .map((a) => `**📄 ${a.title}**\n${a.summary || a.content.slice(0, 200)}...`)
      .join("\n\n")}\n\n詳しくは記事をご覧ください。他にご質問がありましたらお気軽にどうぞ！`;
  }

  const responses: Record<string, string> = {
    こんにちは: "こんにちは！「こねこね」AIアシスタントです。何かお困りのことはありますか？社内の知識について何でもお聞きください😊",
    ありがとう: "どういたしまして！お役に立てて嬉しいです。他にご質問があれば、いつでも聞いてください！",
    default: `「${message}」についてのご質問ですね。\n\n現在、社内ナレッジにその情報が見つかりませんでした。\n\n以下のことをお試しください：\n1. 別のキーワードで検索してみる\n2. ナレッジ記事の投稿画面から新しい情報を追加する\n3. 先輩社員に直接聞いてみる\n\nお力になれず申し訳ありません。他にご質問があればお気軽にどうぞ！`,
  };

  for (const [key, response] of Object.entries(responses)) {
    if (key !== "default" && message.includes(key)) {
      return response;
    }
  }
  return responses.default;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");

  if (sessionId) {
    const session = await prisma.chatSession.findUnique({
      where: { id: sessionId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    return NextResponse.json(session);
  }

  const sessions = await prisma.chatSession.findMany({
    where: { userId: DEMO_USER_ID },
    orderBy: { updatedAt: "desc" },
    take: 10,
  });
  return NextResponse.json(sessions);
}
