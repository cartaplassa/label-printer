import { useCallback, useState } from 'react';

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

function readCookie(name: string): string | undefined {
    if (typeof document === 'undefined') return undefined;

    const encodedName = `${encodeURIComponent(name)}=`;
    const parts = document.cookie ? document.cookie.split('; ') : [];
    const match = parts.find((part) => part.startsWith(encodedName));
    if (!match) return undefined;

    return decodeURIComponent(match.slice(encodedName.length));
}

function writeCookie(name: string, value: string) {
    if (typeof document === 'undefined') return;

    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Max-Age=${COOKIE_MAX_AGE_SECONDS}; Path=/; SameSite=Lax`;
}

export function useOnceAlert(id: string) {
    const cookieName = `lp.alert.dismissed.${id}`;
    const [visible, setVisible] = useState(() => readCookie(cookieName) !== '1');

    const onClose = useCallback(() => {
        writeCookie(cookieName, '1');
        setVisible(false);
    }, [cookieName]);

    return { visible, onClose };
}
