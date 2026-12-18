import { type Config, createDefaultConfig } from '@/domain/config';
import { createMigratedStorage } from '@/lib/migrated-storage';
import { decodeConfig } from './migrations';

const configStorage = createMigratedStorage<Config>({
    key: 'labelPrinterStore',
    version: 1,
    defaultValue: createDefaultConfig,
    decode: decodeConfig,
    migrations: {},
});

export const loadConfig = configStorage.load;
export const saveConfig = configStorage.save;
