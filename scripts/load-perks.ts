// Checks a CSV of perks and writes the SQL that loads them into the shared list.
// It doesn't connect to the database: read the SQL, then run it with the
// Supabase CLI.
//
//   npm run perks:sql -- data/perks.csv <your user id>
import { readFileSync, writeFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'
import { z } from 'zod'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import { parsePerkRows } from './_utils/perk-csv'

function main() {
  const [csvPath, userId] = process.argv.slice(2)
  if (!csvPath?.toLowerCase().endsWith('.csv') || !z.uuid().safeParse(userId).success) {
    throw new Error('Usage: npm run perks:sql -- data/perks.csv <your user id>')
  }

  // Rows may differ in length here: parsePerkRows checks them, with row numbers.
  const rows: string[][] = parse(readUtf8(csvPath), { bom: true, relax_column_count: true })
  const { perks, skipped, errors } = parsePerkRows(rows)
  if (errors.length > 0) {
    throw new Error(`Nothing was written. Fix these first:\n  ${errors.join('\n  ')}`)
  }

  const sqlPath = csvPath.replace(/\.csv$/i, '.sql')
  writeFileSync(sqlPath, toSql(perks, userId))
  if (skipped.length > 0) {
    console.log(`Skipped ${skipped.length} with a ? to fill in: ${skipped.join(', ')}`)
  }
  console.log(`${perks.length} perks are ready in ${sqlPath}. To load them:`)
  console.log(`  npx supabase db query --remote --file ${sqlPath}`)
}

// Excel's plain "CSV" format isn't UTF-8 and would garble curly quotes and
// dashes, so stop instead of loading them wrong.
function readUtf8(path: string): string {
  const bytes = readFileSync(path)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new Error(`${path} isn't UTF-8. In Excel, save it as "CSV UTF-8".`)
  }
}

function quote(text: string): string {
  return `'${text.replaceAll("'", "''")}'`
}

// A perk that's already in the list is updated, so the file can be corrected
// and loaded again. It's one statement, so either every perk loads or none do.
function toSql(perks: PerkTemplate[], userId: string): string {
  const values = perks.map(
    (perk) =>
      `  ('perks', ${quote(perk.name)}, ${quote(JSON.stringify(perk))}::jsonb, ${quote(userId)}::uuid)`,
  )
  return `insert into public.catalog_entries (kind, name, data, created_by)
values
${values.join(',\n')}
on conflict (kind, name_key) do update
  set name = excluded.name, data = excluded.data;
`
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
