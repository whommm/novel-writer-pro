const path = require('path')
const fs = require('fs-extra')
const sqlite3 = require('sqlite3')
const { open } = require('sqlite')

const DATA_DIR = path.join(__dirname, '..', '..', 'data', 'database')
const DB_PATH = path.join(DATA_DIR, 'novelwriter.sqlite')
const SCHEMA_PATH = path.join(__dirname, 'schema.sql')

async function ensureDatabase() {
  await fs.ensureDir(DATA_DIR)
  const db = await open({ filename: DB_PATH, driver: sqlite3.Database })

  // initialize schema if first run
  const exists = await fs.pathExists(DB_PATH)
  if (exists) {
    // still ensure tables exist
    const schema = await fs.readFile(SCHEMA_PATH, 'utf-8')
    await db.exec(schema)
    return db
  }

  const schema = await fs.readFile(SCHEMA_PATH, 'utf-8')
  await db.exec(schema)
  return db
}

module.exports = {
  ensureDatabase,
  DB_PATH
}
