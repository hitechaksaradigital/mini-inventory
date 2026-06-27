import { db } from "@/db";
import { products, stockAdjustments } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { NextRequest } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    const body = await request.json();
    const { type, quantity, note } = body;

    if (isNaN(productId)) {
      return Response.json({ error: "Invalid product ID" }, { status: 400 });
    }

    if (!type || !quantity || quantity <= 0) {
      return Response.json(
        { error: "Type and positive quantity are required" },
        { status: 400 }
      );
    }

    if (type !== "in" && type !== "out") {
      return Response.json({ error: "Type must be 'in' or 'out'" }, { status: 400 });
    }

    // Check current stock for outgoing
    if (type === "out") {
      const [product] = await db
        .select({ stock: products.stock })
        .from(products)
        .where(eq(products.id, productId));

      if (!product) {
        return Response.json({ error: "Product not found" }, { status: 404 });
      }

      if (product.stock < quantity) {
        return Response.json(
          { error: "Insufficient stock" },
          { status: 400 }
        );
      }
    }

    // Create adjustment record
    await db.insert(stockAdjustments).values({
      productId,
      type,
      quantity,
      note: note || null,
    });

    // Update stock
    const stockChange = type === "in" ? quantity : -quantity;
    const [updated] = await db
      .update(products)
      .set({
        stock: sql`${products.stock} + ${stockChange}`,
        updatedAt: new Date(),
      })
      .where(eq(products.id, productId))
      .returning();

    if (!updated) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    return Response.json(updated);
  } catch (error) {
    console.error("Error adjusting stock:", error);
    return Response.json({ error: "Failed to adjust stock" }, { status: 500 });
  }
}
