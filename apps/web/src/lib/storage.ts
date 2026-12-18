import { Effect, Predicate, Schema, SchemaGetter } from 'effect';
import { withFallback } from './schema';

export interface PersistedEnvelope {
    readonly state: unknown;
    readonly version: number;
}

export interface StorageBackend {
    readonly read: (key: string) => PersistedEnvelope | null;
    readonly write: (key: string, envelope: PersistedEnvelope) => void;
}

const PersistedEnvelopeSchema = Schema.Unknown.pipe(
    Schema.decodeTo(
        Schema.Struct({
            state: withFallback(Schema.Unknown, {}),
            version: withFallback(Schema.Finite, 0),
        }),
        {
            decode: SchemaGetter.transform((input: unknown) =>
                Predicate.isObject(input) && 'state' in input
                    ? { state: input.state, version: input.version }
                    : { state: input, version: 0 },
            ),
            encode: SchemaGetter.transform((envelope) => envelope),
        },
    ),
);

const EMPTY_ENVELOPE: PersistedEnvelope = { state: {}, version: 0 };

export function decodePersistedEnvelope(raw: unknown): PersistedEnvelope {
    return Schema.decodeUnknownSync(PersistedEnvelopeSchema)(raw);
}

const localStorageBackend: StorageBackend = {
    read: (key) => {
        try {
            if (typeof localStorage === 'undefined') return null;
            const raw = localStorage.getItem(key);
            return raw === null
                ? null
                : decodePersistedEnvelope(JSON.parse(raw));
        } catch {
            return null;
        }
    },
    write: (key, envelope) => {
        try {
            if (typeof localStorage === 'undefined') return;
            localStorage.setItem(key, JSON.stringify(envelope));
        } catch {
            // Persistence failures are non-fatal; the app keeps working in memory.
        }
    },
};

let activeBackend: StorageBackend = localStorageBackend;

export function setStorageBackend(backend: StorageBackend): void {
    activeBackend = backend;
}

export const readPersisted = (key: string): Effect.Effect<PersistedEnvelope> =>
    Effect.sync(() => activeBackend.read(key) ?? EMPTY_ENVELOPE);

export const writePersisted = (
    key: string,
    version: number,
    state: unknown,
): Effect.Effect<void> =>
    Effect.sync(() => {
        try {
            activeBackend.write(key, { state, version });
        } catch {
            // Persistence failures are non-fatal; the app keeps working in memory.
        }
    });
