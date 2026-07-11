import { Command } from 'commander';
import { Scanner } from './lib/scanner.js';
import { DuplicateFinder } from './lib/duplicates.js'
import { drawProgressBar, formatSize } from './lib/utilities.js';

const program = new Command();

program
    .name("file-organizer")
    .description("CLI tool to organize files")
    .version("1.0.0");


program
    .command("scan <directory>")
    .description("Scan directory and show statistics")
    .action(async (directory) => {
        const scanner = new Scanner();

        scanner.on('scan-start', (data) => {
            console.log(`📂 Scanning: ${data.directory}`);
        });

        scanner.on('error', (errorMessage) => {
            console.error(errorMessage);
            process.exit(1);
        });

        scanner.on('file-found', (data) => {
            process.stdout.write(`\rProcessing... ${drawProgressBar(data.current, data.total)} files`)
        });

        scanner.on('scan-complete', (data) => {
            console.log(`\n\n📊 Scan Results:\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
            console.log(`Total files: ${data.totalFiles}`);
            console.log(`Total size: ${formatSize(data.totalSize)}\n\nBy File Type:`);
            for (const [ext, info] of data.statsMap.entries()) {
                console.log(`  ${ext.padEnd(7)} ${info.count.toString().padEnd(3)} files   ${formatSize(info.totalSize)}`);
            }
            console.log('\nFile Age:');
            console.log(`  Last 7 days:    ${data.statByAge.last7} files`);
            console.log(`  Last 30 days:   ${data.statByAge.last30} files`);
            console.log(`  Older than 90:  ${data.statByAge.older90} files`);

            if (data.topLargest?.length > 0) {
                console.log('\nLargest files:');
                data.topLargest.forEach((f, i) => console.log(`  ${i + 1}. ${f.name.padEnd(25)} ${formatSize(f.size)}`));
            }
            if (data.oldestFile) console.log(`\nOldest file: ${data.oldestFile.name} (modified ${data.oldestFile.daysOld} days ago)`);
        });

        await scanner.scan(directory);
    });

program
    .command("duplicates <directory>")
    .description("Scan directory and show statistics for duplicates")
    .action(async (directory) => {
        const finder = new DuplicateFinder();

        finder.on('search-start', (data) => {
            console.log(`🔍 Searching for duplicates in: ${data.directory}`);
        });

        finder.on('error', (errorMessage) => {
            console.error(errorMessage);
            process.exit(1);
        });

        finder.on('file-processed', (data) => {
            process.stdout.write(`\rCalculating hashes... ${drawProgressBar(data.current, data.total)} files`)
        });

        finder.on('duplicates-found', (data) => {
            console.log(`\n\nFound ${data.duplicates.length} duplicate groups (${formatSize(data.wastedSpace)} wasted):\n`);
            data.duplicates.forEach((group, index) => {
                console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nGroup ${index + 1} (${group.paths.length} copies, ${formatSize(group.size)} each):`);
                console.log(`  SHA-256: ${group.hash.substring(0, 12)}...`);
                group.paths.forEach(p => console.log(`  📄 ${p}`));
                console.log(`  Wasted space: ${formatSize(group.size * (group.paths.length - 1))}\n`);
            });
            console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n💾 Total wasted space: ${formatSize(data.wastedSpace)}`);
        });

        await finder.find(directory);
    });

program.parse();