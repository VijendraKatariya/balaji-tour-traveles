import fs from 'fs';
import path from 'path';
import { MongoClient } from 'mongodb';

const COLLECTIONS = ['packages', 'vehicles', 'bookings', 'reviews', 'inquiries'];
const NEWEST_FIRST = new Set(['packages', 'bookings', 'reviews', 'inquiries']);

class DatabaseService {
  constructor() {
    this.client = null;
    this.db = null;
    this.mode = 'json-fallback';
    this.dbPath = '';
    this.lastError = null;
  }

  readJsonFile() {
    const raw = fs.readFileSync(this.dbPath, 'utf-8');
    return JSON.parse(raw);
  }

  writeJsonFile(data) {
    fs.writeFileSync(this.dbPath, JSON.stringify(data, null, 2), 'utf-8');
  }

  async init({ dbPath, mongoUri, mongoSrvUri, dbName = 'balaji_tour' }) {
    this.dbPath = dbPath;

    const candidates = [mongoUri, mongoSrvUri].filter((u) => u && u.trim() && !u.includes('<db_password>'));
    if (candidates.length === 0) {
      console.log('ℹ️  No MongoDB URI configured. Using local JSON database:', dbPath);
      this.mode = 'json-fallback';
      return this.mode;
    }

    for (const uri of candidates) {
      try {
        const client = new MongoClient(uri, {
          serverSelectionTimeoutMS: 6000,
          connectTimeoutMS: 6000,
          tls: true,
        });
        await client.connect();
        await client.db(dbName).command({ ping: 1 });

        this.client = client;
        this.db = client.db(dbName);
        this.mode = 'mongodb';
        this.lastError = null;
        console.log(`✅ Connected to MongoDB Atlas database "${dbName}"`);
        await this.seedIfEmpty();
        return this.mode;
      } catch (err) {
        this.lastError = err.message;
        const isSslAlert80 = err.message && (err.message.includes('alert number 80') || err.message.includes('tlsv1 alert'));
        if (isSslAlert80) {
          console.log('ℹ️  MongoDB Atlas TLS blocked: Please allow 0.0.0.0/0 in Atlas -> Security -> Network Access.');
        } else {
          console.log(`ℹ️  MongoDB connection attempt failed: ${err.message}`);
        }
      }
    }

    console.log(`ℹ️  Using local JSON database (${dbPath}) until MongoDB Atlas Network Access is enabled.`);
    this.mode = 'json-fallback';
    return this.mode;
  }

  async seedIfEmpty() {
    if (!this.db || !this.dbPath || !fs.existsSync(this.dbPath)) return;

    const pkgCount = await this.db.collection('packages').countDocuments();
    const vehCount = await this.db.collection('vehicles').countDocuments();
    if (pkgCount > 0 || vehCount > 0) return;

    const seed = this.readJsonFile();
    for (const name of COLLECTIONS) {
      const items = Array.isArray(seed[name]) ? seed[name] : [];
      if (items.length === 0) continue;

      // Insert unshift-ordered collections in reverse so {_id: -1} preserves initial order
      const docs = NEWEST_FIRST.has(name) ? [...items].reverse() : items;
      await this.db.collection(name).insertMany(docs.map((d) => ({ ...d })));
    }
    console.log('🌱 Seeded initial packages, vehicles, bookings & reviews into MongoDB Atlas');
  }

  isMongo() {
    return this.mode === 'mongodb' && this.db !== null;
  }

  getStatus() {
    return {
      mode: this.mode,
      database: this.isMongo() ? this.db.databaseName : path.basename(this.dbPath || 'db.json'),
      ...(this.lastError && !this.isMongo() ? { warning: this.lastError } : {}),
    };
  }

  async getAll(collection) {
    if (this.isMongo()) {
      const sortOrder = NEWEST_FIRST.has(collection) ? -1 : 1;
      return this.db
        .collection(collection)
        .find({}, { projection: { _id: 0 } })
        .sort({ _id: sortOrder })
        .toArray();
    }
    const db = this.readJsonFile();
    return Array.isArray(db[collection]) ? [...db[collection]] : [];
  }

  async findOne(collection, query) {
    if (this.isMongo()) {
      return this.db.collection(collection).findOne(query, { projection: { _id: 0 } });
    }
    const items = await this.getAll(collection);
    return items.find((item) =>
      Object.entries(query).every(([k, v]) => item[k] === v)
    ) || null;
  }

  async findPackageByIdOrSlug(idOrSlug) {
    if (this.isMongo()) {
      return this.db
        .collection('packages')
        .findOne({ $or: [{ id: idOrSlug }, { slug: idOrSlug }] }, { projection: { _id: 0 } });
    }
    const items = await this.getAll('packages');
    return items.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
  }

  async insert(collection, doc) {
    if (this.isMongo()) {
      await this.db.collection(collection).insertOne({ ...doc });
      return doc;
    }
    const db = this.readJsonFile();
    if (!Array.isArray(db[collection])) db[collection] = [];
    if (NEWEST_FIRST.has(collection)) {
      db[collection].unshift(doc);
    } else {
      db[collection].push(doc);
    }
    this.writeJsonFile(db);
    return doc;
  }

  async replaceById(collection, id, updatedDoc) {
    if (this.isMongo()) {
      const res = await this.db
        .collection(collection)
        .findOneAndReplace({ id }, { ...updatedDoc }, { returnDocument: 'after', projection: { _id: 0 } });
      return res;
    }
    const db = this.readJsonFile();
    const list = db[collection] || [];
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    list[idx] = updatedDoc;
    this.writeJsonFile(db);
    return updatedDoc;
  }

  async updateFieldsById(collection, id, fields) {
    if (this.isMongo()) {
      return this.db
        .collection(collection)
        .findOneAndUpdate({ id }, { $set: fields }, { returnDocument: 'after', projection: { _id: 0 } });
    }
    const db = this.readJsonFile();
    const list = db[collection] || [];
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...fields };
    this.writeJsonFile(db);
    return list[idx];
  }

  async deleteById(collection, id) {
    if (this.isMongo()) {
      const res = await this.db.collection(collection).deleteOne({ id });
      return res.deletedCount > 0;
    }
    const db = this.readJsonFile();
    const list = db[collection] || [];
    const prevLen = list.length;
    db[collection] = list.filter((item) => item.id !== id);
    if (db[collection].length === prevLen) return false;
    this.writeJsonFile(db);
    return true;
  }

  async close() {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
    }
  }
}

export const dbService = new DatabaseService();
