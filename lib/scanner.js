import { EventEmitter } from 'events';
import fs from 'fs/promises';
import path from 'path';

export class Scanner extends EventEmitter {
    async scan(directory) {
        this.emit('scan-start', { directory });

        try {
            const entries = await fs.readdir(directory, { recursive: true, withFileTypes: true });
            const files = entries.filter(f => f.isFile());

            let counter = 0;
            let totalSize = 0;
            const statByAge = { last7: 0, last30: 0, older90: 0 };
            const now = Date.now();
            const statsMap = new Map();
            const filesData = [];


            for (const file of files) {
                counter += 1;
                const fullPath = path.join(file.parentPath, file.name);
                const relativePath = path.relative(directory, fullPath);
                const stats = await fs.stat(fullPath);

                totalSize += stats.size;

                const daysOld = (now - stats.mtime.getTime()) / (1000 * 60 * 60 * 24);
                if (daysOld <= 7) statByAge.last7++;
                else if (daysOld <= 30) statByAge.last30++;
                else if (daysOld > 90) statByAge.older90++;


                const ext = path.extname(file.name).toLowerCase() || 'no-extension';

                if (!statsMap.has(ext)) {
                    statsMap.set(ext, { count: 1, totalSize: stats.size });
                } else {
                    const currentStats = statsMap.get(ext);
                    currentStats.count += 1;
                    currentStats.totalSize += stats.size;
                    statsMap.set(ext, currentStats);
                }

                filesData.push({
                    name: file.name,
                    size: stats.size,
                    mtime: stats.mtime,
                    daysOld: Math.floor(daysOld)
                });


                this.emit('file-found', { current: counter, total: files.length });
            }

            const topLargest = [...filesData].sort((a, b) => b.size - a.size).slice(0, 3);
            const oldestFile = filesData.length > 0 ? [...filesData].sort((a, b) => b.daysOld - a.daysOld)[0] : null;

            const statistics = {
                totalFiles: files.length,
                totalSize,
                statsMap,
                statByAge,
                topLargest,
                oldestFile
            };

            this.emit('scan-complete', statistics);
        } catch (error) {
            let errorMessage = `❌ Unexpected error: ${error.message}`;
            if (error.code === 'ENOENT') errorMessage = `❌ Error: Directory not found: ${directory}`;
            if (error.code === 'EACCES') errorMessage = `❌ Error: Permission denied: ${directory}`;
            this.emit('error', errorMessage);
        }
    }
}