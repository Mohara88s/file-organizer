import crypto from 'crypto';
import fs from 'fs';

export function formatSize(bytes) {
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    } else if (bytes < 1024 * 1024 * 1024) {
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    } else {
        return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }
}
export function drawProgressBar(current, total, width = 20) {
    const percentage = current / total;
    const filled = Math.round(percentage * width);
    const bar = '█'.repeat(filled) + '░'.repeat(width - filled);
    return `${bar} ${current}/${total}`;
}

export function calculateHash(filePath) {
    return new Promise((resolve, reject) => {
        const hash = crypto.createHash('sha256');
        const stream = fs.createReadStream(filePath);

        stream.on('data', (chunk) => hash.update(chunk));
        stream.on('end', () => resolve(hash.digest('hex')));
        stream.on('error', reject);
    });
}

export function parseDays(value) {
    const days = Number(value);

    if (!Number.isInteger(days) || days <= 0) {
        throw new InvalidArgumentError("Days must be a positive integer");
    }
    return days;
};