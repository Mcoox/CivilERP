import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const clients = [
    {
      id: "seed-client-metroport",
      name: "MetroPort Authority",
      contactName: "Sarah Whitfield",
      email: "s.whitfield@metroport.gov",
      phone: "+1 (415) 555-0142",
      address: "200 Harbor Way, San Francisco, CA",
    },
    {
      id: "seed-client-northbridge",
      name: "Northbridge Developments",
      contactName: "Daniel Okoro",
      email: "daniel@northbridge.dev",
      phone: "+1 (312) 555-0177",
      address: "48 Lakeshore Blvd, Chicago, IL",
    },
    {
      id: "seed-client-summit",
      name: "Summit Infrastructure Group",
      contactName: "Priya Nair",
      email: "priya.nair@summitinfra.com",
      phone: "+1 (206) 555-0193",
      address: "1100 Cascade Ave, Seattle, WA",
    },
  ];

  for (const c of clients) {
    await prisma.client.upsert({
      where: { id: c.id },
      update: c,
      create: c,
    });
  }

  const projects = [
    {
      code: "PRJ-1001",
      name: "Harbor Bridge Retrofit",
      description:
        "Seismic retrofit and deck replacement for the North Harbor bridge span.",
      status: "IN_PROGRESS",
      budget: 4850000,
      location: "San Francisco, CA",
      startDate: new Date("2026-02-01"),
      endDate: new Date("2026-11-30"),
      clientId: "seed-client-metroport",
    },
    {
      code: "PRJ-1002",
      name: "Lakeshore Residential Towers",
      description: "Two 18-storey residential towers with underground parking.",
      status: "PLANNING",
      budget: 12250000,
      location: "Chicago, IL",
      startDate: new Date("2026-05-15"),
      endDate: new Date("2028-01-31"),
      clientId: "seed-client-northbridge",
    },
    {
      code: "PRJ-1003",
      name: "Cascade Interchange Expansion",
      description: "Highway interchange widening and stormwater upgrades.",
      status: "IN_PROGRESS",
      budget: 7600000,
      location: "Seattle, WA",
      startDate: new Date("2026-01-10"),
      endDate: new Date("2027-03-20"),
      clientId: "seed-client-summit",
    },
    {
      code: "PRJ-1004",
      name: "Riverside Water Treatment Plant",
      description: "New 40 MGD water treatment facility with SCADA controls.",
      status: "COMPLETED",
      budget: 9800000,
      location: "Seattle, WA",
      startDate: new Date("2024-06-01"),
      endDate: new Date("2025-12-15"),
      clientId: "seed-client-summit",
    },
  ];

  for (const p of projects) {
    await prisma.project.upsert({
      where: { code: p.code },
      update: p,
      create: p,
    });
  }

  const harbor = await prisma.project.findUnique({
    where: { code: "PRJ-1001" },
  });
  if (harbor) {
    const milestones = [
      { id: "seed-ms-1", title: "Site survey & assessment", completed: true },
      { id: "seed-ms-2", title: "Deck demolition", completed: true },
      { id: "seed-ms-3", title: "Seismic bracing installation", completed: false },
      { id: "seed-ms-4", title: "Final inspection & handover", completed: false },
    ];
    for (const m of milestones) {
      await prisma.milestone.upsert({
        where: { id: m.id },
        update: { ...m, projectId: harbor.id },
        create: { ...m, projectId: harbor.id },
      });
    }
  }

  const clientCount = await prisma.client.count();
  const projectCount = await prisma.project.count();
  console.log(
    `Seed complete: ${clientCount} clients, ${projectCount} projects.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
