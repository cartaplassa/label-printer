import { type Config, createDefaultConfig } from '@/domain/config';
import { createMigratedStorage } from '@/lib/migrated-storage';
import {
    decodeConfig,
    migrateToV1,
    migrateToV2,
    migrateToV3,
} from './migrations';

const configStorage = createMigratedStorage<Config>({
    key: 'labelPrinterStore',
    version: 3,
    defaultValue: createDefaultConfig,
    decode: decodeConfig,
    migrations: {
        1: migrateToV1,
        2: migrateToV2,
        3: migrateToV3,
    },
});

export const loadConfig = configStorage.load;
export const saveConfig = configStorage.save;
