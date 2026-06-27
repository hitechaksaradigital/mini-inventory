import { db } from "@/db";
import { products } from "@/db/schema";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

const seedProducts = [
  {
    name: "Keyboard Mechanical Pro X",
    variant: "Black RGB",
    sku: "KB-PROX-001",
    category: "Elektronik",
    stock: 142,
    imageUrl: "https://images.pexels.com/photos/18311093/pexels-photo-18311093.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100",
  },
  {
    name: "Mouse Wireless M3",
    variant: "Space Grey",
    sku: "MS-WRLS-003",
    category: "Elektronik",
    stock: 12,
    imageUrl: "https://images.pexels.com/photos/2657669/pexels-photo-2657669.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100",
  },
  {
    name: "Pulpen Gel 0.5 Black",
    variant: "Pack of 12",
    sku: "OF-PGL-112",
    category: "Peralatan Kantor",
    stock: 0,
    imageUrl: "https://images.pexels.com/photos/13583360/pexels-photo-13583360.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100",
  },
  {
    name: "Monitor LED 24 inch",
    variant: "Full HD IPS",
    sku: "EL-MON-024",
    category: "Elektronik",
    stock: 35,
    imageUrl: null,
  },
  {
    name: "USB Hub 7-Port",
    variant: "USB 3.0",
    sku: "EL-USB-007",
    category: "Komponen",
    stock: 88,
    imageUrl: null,
  },
  {
    name: "Kabel HDMI 2.1 3M",
    variant: "Premium Gold",
    sku: "KP-HDM-003",
    category: "Komponen",
    stock: 5,
    imageUrl: null,
  },
  {
    name: "Notepad A4 Grid",
    variant: "100 lembar",
    sku: "OF-NPA-100",
    category: "Peralatan Kantor",
    stock: 200,
    imageUrl: null,
  },
  {
    name: "Headset Bluetooth NC",
    variant: "Matte Black",
    sku: "EL-HSB-001",
    category: "Elektronik",
    stock: 0,
    imageUrl: null,
  },
  {
    name: "Stapler Heavy Duty",
    variant: "50 sheet capacity",
    sku: "OF-STP-050",
    category: "Peralatan Kantor",
    stock: 45,
    imageUrl: null,
  },
  {
    name: "SSD NVMe 1TB",
    variant: "PCIe Gen4",
    sku: "KP-SSD-001",
    category: "Komponen",
    stock: 18,
    imageUrl: null,
  },
  {
    name: "Webcam Full HD",
    variant: "Autofocus",
    sku: "EL-WBC-001",
    category: "Elektronik",
    stock: 67,
    imageUrl: null,
  },
  {
    name: "Tinta Printer Black",
    variant: "100ml",
    sku: "OF-TNT-100",
    category: "Peralatan Kantor",
    stock: 3,
    imageUrl: null,
  },
];

export async function POST() {
  try {
    // Check if we already have data
    const existing = await db.select({ count: sql<number>`count(*)::int` }).from(products);
    if (existing[0].count > 0) {
      return Response.json({ message: "Database already seeded", count: existing[0].count });
    }

    const inserted = await db.insert(products).values(seedProducts).returning();
    return Response.json({ message: "Seeded successfully", count: inserted.length });
  } catch (error) {
    console.error("Seed error:", error);
    return Response.json({ error: "Failed to seed database" }, { status: 500 });
  }
}
