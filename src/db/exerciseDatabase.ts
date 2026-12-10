import * as SQLite from 'expo-sqlite';

export const exerciseDbPromise = (async () => {
    await SQLite.importDatabaseFromAssetAsync('exercises.db', {
        assetId: require('./exercises.db'),
    });

    return SQLite.openDatabaseAsync('exercises.db');
})();