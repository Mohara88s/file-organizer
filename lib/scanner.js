import { EventEmitter } from 'events';
import fs from 'fs/promises';
import path from 'path';

export class Scanner extends EventEmitter {
    async scan(directory) {
        this.emit('scan-start', { directory });

        try {
            const files = await fs.readdir(directory, { recursive: true });

            for (const file of files) {
                const fullPath = path.join(directory, file);

                const stats = await fs.stat(fullPath);
                this.emit('file-found', { path: file, size: stats.size });
            }

            this.emit('scan-complete', { totalFiles: files.length });
        } catch (error) {
            if (error.code === 'ENOENT') {
                this.emit('error', `Directory not found: ${directory}`);
            } else {
                this.emit('error', `Unexpected error: ${error.message}`);
            }
        }
    }
}