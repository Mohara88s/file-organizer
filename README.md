# file-organizer

This is the cli-app to scan directories, search duplicates, organize files and
cleanup old files.

## Installation

```bash
# Clone repository
git clone https://github.com/Mohara88s/file-organizer.git

# Go to folder
cd file-organizer

# Install dependencies
npm install
```

## Run exemples

```bash
# Using Node.js

# 1. Scan the directory and show statistics
node file-organizer.js scan ./Downloads

# 2. Scan the directory and show statistics for duplicates
node file-organizer.js duplicates ./Downloads

# 3. Organize files in a directory 'Downloads' by copying them to 'Organized'
node file-organizer.js organize ./Downloads --output ./Organized

# 4. Delete files in a directory that are older than specified days (DRY RUN MODE)
node file-organizer.js cleanup ./Downloads --older-than 90

# 5. Delete files in a directory that are older than specified days (DELETING MODE)
node file-organizer.js cleanup ./Downloads --older-than 90 --confirm


# Using aliases

# 1. Organize files in a directory 'Downloads' by copying them to 'Organized'
node file-organizer.js organize ./Downloads -o ./Organized

# 2. Delete files in a directory that are older than specified days (DRY RUN MODE)
node file-organizer.js cleanup ./Downloads -t 90

# 3. Delete files in a directory that are older than specified days (DELETING MODE)
node file-organizer.js cleanup ./Downloads -t 90 -c


# Using scripts

# 1. Scan the directory and show statistics
npm run scan ./Downloads

# 2. Scan the directory and show statistics for duplicates
npm run duplicates ./Downloads

# 3. Organize files in a directory 'Downloads' by copying them to 'Organized'
npm run organize -- ./Downloads --output ./Organized

# 4. Delete files in a directory that are older than specified days (DRY RUN MODE)
npm run cleanup -- ./Downloads --older-than 90

# 5. Delete files in a directory that are older than specified days (DELETING MODE)
npm run cleanup -- ./Downloads --older-than 90 --confirm
```

## Project Structure

```
.
├── lib/               # Contains all js files with classes for the project.
│   ├── cleanup.js     # Contains Cleanup class
│   ├── duplicates.js  # Contains Duplicates class
│   ├── organizer.js   # Contains Organizer class
│   ├── scanner.js     # Contains Scanner class
│   └── utilities.js   # Contains additional functions
├── .gitignore         # Specifies files and directories to ignore in version control
├── file-organizer.js  # The main entry point of the application with commander program code
├── package-lock.json  # The technical document that serves to record and ensure the determinism of project dependencies
├── package.json       # Lists project dependencies and scripts
├── README.md          # Project overview and documentation
```
