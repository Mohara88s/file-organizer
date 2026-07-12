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
            let totalSize = 0;

            for (const file of files) {
                counter++;
                const fullPath = path.join(file.parentPath, file.name);
                const stats = await fs.stat(fullPath);
                const daysOld = Math.floor((now - stats.mtime.getTime()) / (1000 * 60 * 60 * 24));
                const creationDay = stats.mtime.toISOString().split('T')[0]

                if (daysOld > threshold) {
                    filesToDelete.push({ name: file.name, path: fullPath, size: stats.size, daysOld, creationDay });
                    totalSize += stats.size;
                }

                this.emit('file-found', { current: counter, total: files.length });
            }

            this.emit('files-found', { filesToDelete, totalSize, confirm });


            counter = 0;
            let freed = 0;

            if (confirm) {
                for (const file of filesToDelete) {
                    try {
                        await fs.unlink(file.path);
                        counter++;
                        freed += file.size;
                        this.emit('file-deleted', { current: counter, total: filesToDelete.length });
                    } catch (error) {
                        this.emit('error', `❌ Cannot delete ${file.path}: ${error.message}`);
                    }
                }
            }
            this.emit('cleanup-complete', { numDeleted: counter, freed });

        } catch (error) {
            let errorMessage = `❌ Unexpected error: ${error.message}`;
            if (error.code === 'ENOENT') errorMessage = `❌ Error: Directory not found: ${directory}`;
            if (error.code === 'EACCES') errorMessage = `❌ Error: Permission denied: ${directory}`;
            this.emit('error', errorMessage);
        }
    }
}