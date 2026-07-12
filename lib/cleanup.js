import { EventEmitter } from 'events';
import fs from 'fs/promises';
import path from 'path';

export class Cleanup extends EventEmitter {
    async cleanup(directory, threshold, confirm) {
        this.emit('cleanup-start', { directory, threshold });

        try {
            const entries = await fs.readdir(directory, { recursive: true, withFileTypes: true });
            const files = entries.filter(f => f.isFile());

            let counter = 0;
            const filesToDelete = [];
            const now = Date.now();

            for (const file of files) {
                counter += 1;
                const fullPath = path.join(file.parentPath, file.name);
                const stats = await fs.stat(fullPath);
                const daysOld = Math.floor((now - stats.mtime.getTime()) / (1000 * 60 * 60 * 24));
                const creationDay = stats.mtime.toISOString().split('T')[0]

                if (daysOld > threshold) {
                    filesToDelete.push({ name: file.name, path: fullPath, size: stats.size, daysOld, creationDay });
                }

                this.emit('file-found', { current: counter, total: files.length });
            }

            this.emit('files-found', { filesToDelete });


        } catch (error) {
            let errorMessage = `❌ Unexpected error: ${error.message}`;
            if (error.code === 'ENOENT') errorMessage = `❌ Error: Directory not found: ${directory}`;
            if (error.code === 'EACCES') errorMessage = `❌ Error: Permission denied: ${directory}`;
            this.emit('error', errorMessage);
        }
    }
}