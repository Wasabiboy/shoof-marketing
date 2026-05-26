import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import * as schema from "./schema"

type Db = ReturnType<typeof drizzle<typeof schema>>

let _db: Db | undefined

function getDb(): Db {
  if (!_db) {
    _db = drizzle(neon(process.env.DATABASE_URL!), { schema })
  }
  return _db
}

// Proxy defers neon() until the first actual DB call at request time,
// so importing this module at build time never throws.
export const db: Db = new Proxy({} as Db, {
  get(_, prop) {
    return Reflect.get(getDb(), prop)
  },
})
