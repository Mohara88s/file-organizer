import { EventEmitter } from 'events';
import fs from 'fs/promises';
import path from 'path';
import { createReadStream, createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';

const categories = {
    Documents: ['.pdf', '.docx', '.doc', '.txt', '.md', '.xlsx', '.pptx'],
    Images: ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.bmp'],
    Archives: ['.zip', '.rar', '.tar', '.gz', '.7z'],
    Code: ['.js', '.py', '.java', '.cpp', '.html', '.css', '.json'],
    Videos: ['.mp4', '.avi', '.mkv', '.mov', '.webm'],
    Other: []
};

export class Organizer extends EventEmitter {
    async organize(directory, targetDirectory) {
        this.emit('organize-start', { directory, targetDirectory });

        try {
            for (const category of Object.keys(categories)) {
                await fs.mkdir(path.join(targetDirectory, category), { recursive: true });
                this.emit('folder-created', { category });
            }

            const entries = await fs.readdir(directory, { recursive: true, withFileTypes: true });
            const files = entries.filter(f => f.isFile());

            let counter = 0;
            let totalSize = 0;
            let totalCopied = 0;
            const summary = { Documents: 0, Images: 0, Archives: 0, Code: 0, Videos: 0, Other: 0 };
            this.emit('copy-start', { current: counter, total: files.length });

            for (const file of files) {
                try {
                    counter += 1;
                    const fullPath = path.join(file.parentPath, file.name);

                    const ext = path.extname(file.name).toLowerCase() || 'no-extension';


                    let targetCategory = 'Other';
                    for (const [category, exts] of Object.entries(categories)) {
                        if (exts.includes(ext)) { targetCategory = category; break; }
                    }

                    let targetName = file.name;
                    let targetPath = path.join(targetDirectory, targetCategory, targetName);
                    let fileNameCounter = 1;

                    while (true) {
                        try {
                            await fs.access(targetPath);
                            const nameWithoutExt = path.basename(file.name, ext);
                            targetName = `${nameWithoutExt}(${fileNameCounter})${ext}`;
                            targetPath = path.join(targetDirectory, targetCategory, targetName);
                            fileNameCounter++;
                        } catch { break; }
                    }

                    const stats = await fs.stat(fullPath);
                    if (stats.size >= 10 * 1024 * 1024) {
                        await pipeline(createReadStream(fullPath), createWriteStream(targetPath));
                    } else {
                        await fs.copyFile(fullPath, targetPath);
                    }

                    summary[targetCategory]++;
                    totalSize += stats.size;
                    totalCopied++;

                    this.emit('copy-complete', { current: counter, total: files.length });
                } catch (error) {
                    let errorMessage = `❌ Copy error: ${error.message}`;
                    this.emit('error', errorMessage);
                }
            }

            const statistics = { summary, totalCopied, totalSize, targetDirectory };

            this.emit('organize-complete', statistics);
        } catch (error) {
            let errorMessage = `❌ Unexpected error: ${error.message}`;
            if (error.code === 'ENOENT') errorMessage = `❌ Error: Directory not found: ${directory}`;
            if (error.code === 'EACCES') errorMessage = `❌ Error: Permission denied: ${directory}`;
            this.emit('error', errorMessage);
        }
    }
}