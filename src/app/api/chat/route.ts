import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { getOrCreateCurrentUser } from "@/lib/user";

type ToolCall = {
  id: string;
  function: {
    name: string;
    arguments: string;
  };
};

async function processDiscrepancyToolCalls(toolCalls: ToolCall[], userDbId: string) {
  return Promise.all(
    toolCalls.map(async (toolCall) => {
      if (toolCall.function.name !== "log_discrepancy") {
        return { tool_call_id: toolCall.id, output: "Unsupported tool." };
      }

      try {
        const args = JSON.parse(toolCall.function.arguments || "{}");
        const partNumber = String(args.part_number || "UNKNOWN").trim();
        const issueDescription = String(args.issue_description || "No details provided").trim();

        await prisma.discrepancyLog.create({
          data: {
            userId: userDbId,
            partNumber,
            issueDescription,
          },
        });

        return {
          tool_call_id: toolCall.id,
          output: "Discrepancy logged successfully.",
        };
      } catch {
        return {
          tool_call_id: toolCall.id,
          output: "Failed to parse discrepancy payload.",
        };
      }
    }),
  );
}

function extractAssistantText(messages: Awaited<ReturnType<typeof openai.beta.threads.messages.list>>) {
  const assistantMessage = messages.data.find((message) => message.role === "assistant");

  if (!assistantMessage) {
    return "I could not produce a response.";
  }

  const textPart = assistantMessage.content.find((part) => part.type === "text");

  if (textPart && textPart.type === "text") {
    return textPart.text.value;
  }

  return "I could not produce a response.";
}

export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getOrCreateCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "User record unavailable" }, { status: 400 });
  }

  if (!user.isPro && user.messageCount >= 5) {
    return NextResponse.json({ error: "Free tier limit reached." }, { status: 402 });
  }

  const body = (await request.json()) as { message?: string; threadId?: string };
  const message = body.message?.trim();

  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  if (!process.env.OPENAI_ASSISTANT_ID) {
    return NextResponse.json({ error: "OPENAI_ASSISTANT_ID is not configured" }, { status: 500 });
  }

  const thread = body.threadId
    ? { id: body.threadId }
    : await openai.beta.threads.create({
        metadata: {
          product: "ditchwitchar",
          equipment_context: "auger-boring,hdd,trenchless",
        },
      });

  await openai.beta.threads.messages.create(thread.id, {
    role: "user",
    content: message,
  });

  let run = await openai.beta.threads.runs.createAndPoll(thread.id, {
    assistant_id: process.env.OPENAI_ASSISTANT_ID,
    tools: [
      { type: "file_search" },
      {
        type: "function",
        function: {
          name: "log_discrepancy",
          description:
            "Call this when the user reports a Ditch Witch part discrepancy or factory labeling error. Save part number and issue details.",
          parameters: {
            type: "object",
            properties: {
              part_number: { type: "string" },
              issue_description: { type: "string" },
            },
            required: ["part_number", "issue_description"],
          },
        },
      },
    ],
  });

  if (run.status === "requires_action" && run.required_action?.type === "submit_tool_outputs") {
    const toolCalls = run.required_action.submit_tool_outputs.tool_calls as ToolCall[];
    const outputs = await processDiscrepancyToolCalls(toolCalls, user.id);

    run = await openai.beta.threads.runs.submitToolOutputsAndPoll(thread.id, run.id, {
      tool_outputs: outputs,
    });
  }

  if (run.status !== "completed") {
    return NextResponse.json({ error: `Run failed with status: ${run.status}` }, { status: 500 });
  }

  const messages = await openai.beta.threads.messages.list(thread.id, { order: "desc", limit: 10 });
  const reply = extractAssistantText(messages);

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { messageCount: { increment: 1 } },
  });

  return NextResponse.json({
    reply,
    threadId: thread.id,
    messageCount: updatedUser.messageCount,
    isPro: updatedUser.isPro,
  });
}
