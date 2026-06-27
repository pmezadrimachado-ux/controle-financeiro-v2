import { DB_SCHEMA, STORE_NAMES } from './db.schema.js';
import { createSeedData } from './db.seed.js';

let dbPromise = null;

export function openDatabase() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_SCHEMA.name, DB_SCHEMA.version);

    request.onupgradeneeded = (event) => {
      const database = event.target.result;

      createStores(database);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });

  return dbPromise;
}

export async function initializeDatabase() {
  const database = await openDatabase();
  const hasSeed = await hasMetadata(database);

  if (!hasSeed) {
    await seedDatabase(database);
  }

  await updateLastOpenedAt();

  return database;
}

export async function getAll(storeName) {
  const database = await openDatabase();

  return requestToPromise(
    database
      .transaction(storeName, 'readonly')
      .objectStore(storeName)
      .getAll(),
  );
}

export async function getById(storeName, id) {
  const database = await openDatabase();

  return requestToPromise(
    database
      .transaction(storeName, 'readonly')
      .objectStore(storeName)
      .get(id),
  );
}

export async function put(storeName, value) {
  const database = await openDatabase();

  return requestToPromise(
    database
      .transaction(storeName, 'readwrite')
      .objectStore(storeName)
      .put(value),
  );
}

export async function putMany(storeName, values = []) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);

    values.forEach((value) => store.put(value));

    transaction.oncomplete = () => resolve(values);
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function remove(storeName, id) {
  const database = await openDatabase();

  return requestToPromise(
    database
      .transaction(storeName, 'readwrite')
      .objectStore(storeName)
      .delete(id),
  );
}

export async function clearStore(storeName) {
  const database = await openDatabase();

  return requestToPromise(
    database
      .transaction(storeName, 'readwrite')
      .objectStore(storeName)
      .clear(),
  );
}

export async function getByIndex(storeName, indexName, value) {
  const database = await openDatabase();

  return requestToPromise(
    database
      .transaction(storeName, 'readonly')
      .objectStore(storeName)
      .index(indexName)
      .getAll(value),
  );
}

export async function exportDatabaseSnapshot() {
  const entries = await Promise.all(
    STORE_NAMES.map(async (storeName) => [storeName, await getAll(storeName)]),
  );

  return Object.fromEntries(entries);
}

function createStores(database) {
  Object.entries(DB_SCHEMA.stores).forEach(([storeName, config]) => {
    if (database.objectStoreNames.contains(storeName)) return;

    const store = database.createObjectStore(storeName, {
      keyPath: config.keyPath,
    });

    config.indexes.forEach((index) => {
      store.createIndex(index.name, index.keyPath, index.options);
    });
  });
}

async function hasMetadata(database) {
  const metadata = await requestToPromise(
    database
      .transaction('metadata', 'readonly')
      .objectStore('metadata')
      .get('app_metadata'),
  );

  return Boolean(metadata);
}

async function seedDatabase(database) {
  const seed = createSeedData();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAMES, 'readwrite');

    Object.entries(seed).forEach(([storeName, values]) => {
      const store = transaction.objectStore(storeName);
      values.forEach((value) => store.put(value));
    });

    transaction.oncomplete = () => resolve(seed);
    transaction.onerror = () => reject(transaction.error);
  });
}

async function updateLastOpenedAt() {
  const metadata = await getById('metadata', 'app_metadata');

  if (!metadata) return;

  await put('metadata', {
    ...metadata,
    lastOpenedAt: new Date().toISOString(),
  });
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
