import { db } from "@/db";
import { products } from "@/db/schema";
import { eq, ilike, or, sql, SQL } from "drizzle-orm";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const search = url.searchParams.get("search") || "";
    const category = url.searchParams.get("category") || "";
    const status = url.searchParams.get("status") || "";
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    const conditions: SQL[] = [];

    if (search) {
      conditions.push(
        or(
          ilike(products.name, `%${search}%`),
          ilike(products.sku, `%${search}%`)
        )!
      );
    }

    if (category && category !== "Semua Kategori") {
      conditions.push(eq(products.category, category));
    }

    if (status && status !== "Semua Status") {
      if (status === "Tersedia") {
        conditions.push(sql`${products.stock} > 20`);
      } else if (status === "Stok Menipis") {
        conditions.push(sql`${products.stock} > 0 AND ${products.stock} <= 20`);
      } else if (status === "Habis") {
        conditions.push(eq(products.stock, 0));
      }
    }

    const whereClause = conditions.length > 0
      ? sql`${sql.join(conditions, sql` AND `)}`
      : undefined;

    const [data, countResult] = await Promise.all([
      db
        .select()
        .from(products)
        .where(whereClause)
        .limit(limit)
        .offset(offset)
        .orderBy(products.createdAt),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(products)
        .where(whereClause),
    ]);

    const total = countResult[0]?.count || 0;

    return Response.json({
      products: data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return Response.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, variant, sku, category, stock, imageUrl } = body;

    if (!name || !sku || !category) {
      return Response.json(
        { error: "Name, SKU, and category are required" },
        { status: 400 }
      );
    }

    const [product] = await db
      .insert(products)
      .values({
        name,
        variant: variant || null,
        sku,
        category,
        stock: stock || 0,
        imageUrl: imageUrl || null,
      })
      .returning();

    return Response.json(product, { status: 201 });
  } catch (error: unknown) {
    console.error("Error creating product:", error);
    const message = error instanceof Error ? error.message : "Failed to create product";
    if (message.includes("unique") || message.includes("duplicate")) {
      return Response.json({ error: "SKU already exists" }, { status: 409 });
    }
    return Response.json({ error: "Failed to create product" }, { status: 500 });
  }
}
