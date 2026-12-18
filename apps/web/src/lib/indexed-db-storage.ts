import {
    type PersistedEnvelope,
    type StorageBackend,
    setStorageBackend,
} from './storage';

const DATABASE_NAME = 'label-printer';
const DATABASE_VERSION = 1;
const STORE_NAME = 'persisted';

interface StoredRecord extends PersistedEnvelope {
    readonly key: string;
}

function openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'key' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () =>
            reject(request.error ?? new Error('Failed to open IndexedDB'));
        request.onblocked = () =>
            reject(new Error('IndexedDB upgrade is blocked'));
    });
}

function loadRecords(db: IDBDatabase): Promise<StoredRecord[]> {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const request = transaction.objectStore(STORE_NAME).getAll();

        request.onsuccess = () =>
            resolve((request.result ?? []) as StoredRecord[]);
        request.onerror = () =>
            reject(request.error ?? new Error('Failed to load stored records'));
    });
}

function putRecord(db: IDBDatabase, record: StoredRecord): Promise<void> {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        transaction.objectStore(STORE_NAME).put(record);

        transaction.oncomplete = () => resolve();
        transaction.onerror = () =>
            reject(transaction.error ?? new Error('Failed to save record'));
        transaction.onabort = () =>
            reject(
                transaction.error ?? new Error('Storage transaction aborted'),
            );
    });
}

function createBackend(
    db: IDBDatabase,
    cache: Map<string, PersistedEnvelope>,
): StorageBackend {
    const queues = new Map<string, Promise<void>>();

    return {
        read: (key) => cache.get(key) ?? null,
        write: (key, envelope) => {
            cache.set(key, envelope);

            const previous = queues.get(key) ?? Promise.resolve();
            const next = previous
                .catch(() => undefined)
                .then(() => putRecord(db, { key, ...envelope }));

            queues.set(key, next);
            void next.catch((error) => {
                console.error('Storage save failed:', error);
            });
        },
    };
}

async function requestPersistentStorage(): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.storage?.persist) return;

    try {
        await navigator.storage.persist();
    } catch (error) {
        console.warn('Persistent storage request failed:', error);
    }
}

export async function bootstrapIndexedDbStorage(): Promise<void> {
    if (typeof indexedDB === 'undefined') {
        throw new Error('IndexedDB is not available');
    }

    const db = await openDatabase();
    const records = await loadRecords(db);
    const cache = new Map<string, PersistedEnvelope>();

    for (const { key, state, version } of records) {
        cache.set(key, { state, version });
    }

    setStorageBackend(createBackend(db, cache));
    void requestPersistentStorage();
}
