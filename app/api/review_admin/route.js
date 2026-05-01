import { db, ok, requireAuth, clean, uuidv4, OPTIONS_HANDLER } from "@/lib/api";

export const OPTIONS = OPTIONS_HANDLER;
export async function POST(request) {
  const auth = requireAuth(request);
  if (auth.error) return auth.error;

  const body = await request.json();

  const isAdmin = auth.user.role === "admin";

  const review = {
    id: uuidv4(),
    productId: body.productId || null,

    // ✅ allow admin override name, otherwise use logged-in user
    userName: isAdmin && body.userName ? body.userName : auth.user.name,

    userId: auth.user.id,

    rating: Math.max(1, Math.min(5, parseInt(body.rating) || 5)),
    comment: body.comment || "",
    createdAt: new Date(),
  };

  const database = await db();
  await database.collection("reviews").insertOne(review);

  return ok(clean(review));
}
