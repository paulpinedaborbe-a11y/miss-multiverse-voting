import { getStore } from "@netlify/blobs";

const DELEGATES = [
  { name: "Carol De Vill", flag: "🇵🇭", country: "Philippines" },
  { name: "Dolle Blushe", flag: "🇪🇸", country: "Spain" },
  { name: "Blushgeton", flag: "🇦🇺", country: "Australia" },
  { name: "Shanique Blackwood", flag: "🇯🇲", country: "Jamaica" },
  { name: "Linamoon Dorski", flag: "🇹🇭", country: "Thailand" },
  { name: "Azure Jewe Royale", flag: "🇱🇰", country: "Sri Lanka" },
  { name: "Jessie Royale", flag: "🇯🇵", country: "Japan" },
  { name: "Pawnza", flag: "🇨🇭", country: "Switzerland" },
  { name: "Ilizía Vein", flag: "🇨🇴", country: "Colombia" },
  { name: "Jenny Thalia Brown", flag: "🇺🇸", country: "USA" },
  { name: "Zatanna Zatara", flag: "🇲🇽", country: "Mexico" },
  { name: "Seo Kim", flag: "🇰🇷", country: "South Korea" }
];

export default async (request) => {
  if (request.method !== "GET") {
    return Response.json({ error: "Method not allowed." }, { status: 405 });
  }

  try {
    const store = getStore({
      name: "miss-multiverse-ballots",
      consistency: "strong"
    });

    const totals = DELEGATES.map((delegate) => ({
      ...delegate,
      points: 0
    }));

    for await (const page of store.list({ paginate: true })) {
      for (const item of page.blobs) {
        const ballot = await store.get(item.key, { type: "json" });

        if (
          ballot &&
          Array.isArray(ballot.scores) &&
          ballot.scores.length === totals.length
        ) {
          ballot.scores.forEach((score, index) => {
            if (
              Number.isInteger(score) &&
              score >= 1 &&
              score <= 3
            ) {
              totals[index].points += score;
            }
          });
        }
      }
    }

    return Response.json(
      { leaderboard: totals },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Leaderboard error:", error);
    return Response.json(
      { error: "The leaderboard could not be loaded." },
      { status: 500 }
    );
  }
};
