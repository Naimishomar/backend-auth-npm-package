import fs from 'fs-extra';
import path from 'path';
export class FileWriter {
    static async createBackup(targetPath) {
        const backupDir = path.join(process.cwd(), '.backup');
        if (await fs.pathExists(targetPath)) {
            await fs.ensureDir(backupDir);
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const backupPath = path.join(backupDir, `${path.basename(targetPath)}_${timestamp}`);
            await fs.copy(targetPath, backupPath);
        }
    }
    static async writeSafe(targetPath, content, createBackup = true) {
        if (createBackup && await fs.pathExists(targetPath)) {
            await this.createBackup(targetPath);
        }
        await fs.ensureDir(path.dirname(targetPath));
        await fs.writeFile(targetPath, content, 'utf8');
    }
    static async copyDirectorySafe(sourceDir, targetDir, variables = {}) {
        if (!(await fs.pathExists(sourceDir))) {
            throw new Error(`Source directory not found: ${sourceDir}`);
        }
        await fs.ensureDir(targetDir);
        const items = await fs.readdir(sourceDir);
        for (const item of items) {
            const sourcePath = path.join(sourceDir, item);
            const destPath = path.join(targetDir, item);
            const stat = await fs.stat(sourcePath);
            if (stat.isDirectory()) {
                await this.copyDirectorySafe(sourcePath, destPath, variables);
            }
            else {
                await this.copyFileWithVariables(sourcePath, destPath, variables);
            }
        }
    }
    static async copyFileWithVariables(sourcePath, destPath, variables) {
        const stat = await fs.stat(sourcePath);
        // If it's a binary file or an image, just copy it directly.
        // For simplicity, we assume all files in templates are text. We could enhance this later.
        let content = await fs.readFile(sourcePath, 'utf8');
        // Replace all occurrences of {{KEY}} with variables[KEY]
        for (const [key, value] of Object.entries(variables)) {
            const regex = new RegExp(`{{${key}}}`, 'g');
            content = content.replace(regex, value);
        }
        await this.writeSafe(destPath, content, false); // Don't backup individual new files from templates unless overwriting
    }
}
