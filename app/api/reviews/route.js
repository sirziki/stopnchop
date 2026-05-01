import { db, ok, requireAuth, clean, uuidv4, OPTIONS_HANDLER } from "@/lib/api";

export const OPTIONS = OPTIONS_HANDLER;

// ✅ GET all reviews (optionally filter by productId)
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  const filter = {};
  if (productId) filter.productId = productId;

  const database = await db();

  const reviews = await database
    .collection("reviews")
    .find(filter)
    .sort({ createdAt: -1 }) // newest first
    .toArray();

  return ok(clean(reviews));
}

// ✅ POST create review
export async function POST(request) {
  const auth = requireAuth(request);
  if (auth.error) return auth.error;

  const body = await request.json();

  const review = {
    id: uuidv4(),
    productId: body.productId,
    userId: auth.user.id,
    userName: auth.user.name,
    rating: Math.max(1, Math.min(5, parseInt(body.rating) || 5)),
    comment: body.comment || "",
    createdAt: new Date(),
  };

  const database = await db();
  await database.collection("reviews").insertOne(review);

  return ok(clean(review));
}

import { requireAdmin } from "@/lib/api";

export async function DELETE(request) {
  const auth = requireAdmin(request);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  const database = await db();
  await database.collection("reviews").deleteOne({ id });

  return ok({ success: true });
}
// ✅ UPDATE review
export async function PUT(request) {
  const auth = requireAuth(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const { id, rating, comment } = body;

  const database = await db();

  const updated = {
    ...(rating && { rating: Math.max(1, Math.min(5, parseInt(rating))) }),
    ...(comment !== undefined && { comment }),
    updatedAt: new Date(),
  };

  await database.collection("reviews").updateOne({ id }, { $set: updated });

  return ok({ success: true });
}
