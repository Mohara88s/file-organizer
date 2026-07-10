import { InvalidArgumentError, program } from "commander";

import { Scanner } from './lib/scanner.js';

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
            console.error(`❌ Помилка сканування: ${errorMessage}`);
        });

        scanner.on('file-found', (data) => {
            // оновлення прогрес-бару
        });

        scanner.on('scan-complete', (data) => {
            console.log(`Found ${data.totalFiles} files`);
        });

        await scanner.scan(directory);
    });

program.parse();