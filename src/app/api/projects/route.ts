import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { PROJECT_STATUSES } from "@/lib/format";

export async function GET() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: { client: true },
  });
  return NextResponse.json(projects);
}

function generateCode() {
  return `PRJ-${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json(
      { error: "Project name is required." },
      { status: 400 },
    );
  }
  if (!body.clientId || typeof body.clientId !== "string") {
    return NextResponse.json(
      { error: "A client must be selected." },
      { status: 400 },
    );
  }

  const client = await prisma.client.findUnique({
    where: { id: body.clientId },
  });
  if (!client) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  const status =
    typeof body.status === "string" &&
    (PROJECT_STATUSES as readonly string[]).includes(body.status)
      ? body.status
      : "PLANNING";

  let code = typeof body.code === "string" && body.code.trim()
    ? body.code.trim()
    : generateCode();

  for (let i = 0; i < 5; i++) {
    const existing = await prisma.project.findUnique({ where: { code } });
    if (!existing) break;
    code = generateCode();
  }

  const project = await prisma.project.create({
    data: {
      code,
      name: body.name.trim(),
      description: body.description?.trim() || null,
      status,
      budget: Number.isFinite(Number(body.budget)) ? Number(body.budget) : 0,
      location: body.location?.trim() || null,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      clientId: body.clientId,
    },
    include: { client: true },
  });

  return NextResponse.json(project, { status: 201 });
}
