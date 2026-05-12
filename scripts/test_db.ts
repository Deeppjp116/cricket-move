import { db } from "../src/db/index";
import { teams } from "../src/db/schema";
import { desc } from "drizzle-orm";

async function test() {
  try {
    const result = await db.select().from(teams).orderBy(desc(teams.id)).limit(1);
    console.log("Success:", result);
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
