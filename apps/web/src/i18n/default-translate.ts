import { en } from './locales/en';
import type { Translate } from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const lookup = (key: string): string | undefined => {
    let current: unknown = en.translation;
    for (const part of key.split('.')) {
        if (!isRecord(current)) return undefined;
        current = current[part];
    }
    return typeof current === 'string' ? current : undefined;
};

const englishPluralSuffix = (count: number): '_one' | '_other' =>
    Math.abs(count) % 10 === 1 && Math.abs(count) % 100 !== 11
        ? '_one'
        : '_other';

const interpolate = (
    message: string,
    options?: Record<string, unknown>,
): string =>
    message.replace(/\{\{(\w+)\}\}/g, (_match, name: string) =>
        String(options?.[name] ?? ''),
    );

/**
 * English fallback for domain code. Domain functions stay framework-free but
 * still read their messages from the same dictionary as the UI.
 */
export const enTranslate: Translate = (key, options) => {
    const count = options?.count;
    const suffix = typeof count === 'number' ? englishPluralSuffix(count) : '';
    const message = lookup(`${key}${suffix}`) ?? lookup(key);
    return message === undefined ? key : interpolate(message, options);
};
