import { EventEmitter } from 'events';
import fs from 'fs/promises';
import path from 'path';
import { calculateHash } from './utilities.js';


export class DuplicateFinder extends EventEmitter {
    async find(directory) {
        this.emit('search-start', { directory });

        try {
            const entries = await fs.readdir(directory, { recursive: true, withFileTypes: true });
            const files = entries.filter(f => f.isFile());

            let counter = 0;
            const hashMap = new Map();

            for (const file of files) {
                counter += 1;
                const fullPath = path.join(file.parentPath, file.name);
                const hash = await calculateHash(fullPath);
                const stats = await fs.stat(fullPath);

                if (!hashMap.has(hash)) {
                    hashMap.set(hash, { size: stats.size, paths: [] });
                }
                hashMap.get(hash).paths.push(fullPath);

                this.emit('file-processed', { current: counter, total: files.length });
            }

            const duplicates = [];
            let wastedSpace = 0;

            for (const [hash, data] of hashMap.entries()) {
                if (data.paths.length > 1) {
                    duplicates.push({ hash, ...data });
                    wastedSpace += data.size * (data.paths.length - 1);
                }
            }

            const statistics = { duplicates, wastedSpace };

            this.emit('duplicates-found', statistics);
        } catch (error) {
            let errorMessage = `❌ Unexpected error: ${error.message}`;
            if (error.code === 'ENOENT') errorMessage = `❌ Error: Directory not found: ${directory}`;
            if (error.code === 'EACCES') errorMessage = `❌ Error: Permission denied: ${directory}`;
            this.emit('error', errorMessage);
        }
    }
}