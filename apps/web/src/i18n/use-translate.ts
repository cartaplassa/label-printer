import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { Translate } from './types';

/** Bridges i18next's typed `t` to the plain function domain code accepts. */
export function useTranslate(): Translate {
    const { t } = useTranslation();

    return useCallback(
        (key, options) =>
            t(key as never, options as never) as unknown as string,
        [t],
    );
}
