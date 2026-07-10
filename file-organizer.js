import { Command } from 'commander';
import { Scanner } from './lib/scanner.js';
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

program.parse();