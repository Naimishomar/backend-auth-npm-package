import { spawn } from 'child_process';
import chalk from 'chalk';
export class DependencyInstaller {
    /**
     * Installs dependencies using the appropriate package manager.
     */
    static async install(cwd, language, dependencies) {
        if (dependencies.length === 0)
            return;
        let command = '';
        let args = [];
        if (language === 'typescript' || language === 'javascript') {
            command = 'npm';
            args = ['install', ...dependencies];
        }
        else if (language === 'python') {
            command = 'pip';
            args = ['install', ...dependencies];
        }
        else if (language === 'go') {
            command = 'go';
            args = ['get', ...dependencies];
        }
        else if (language === 'rust') {
            command = 'cargo';
            args = ['add', ...dependencies];
        }
        else {
            console.warn(chalk.yellow(`Dependency installation not supported automatically for language: ${language}`));
            return;
        }
        return new Promise((resolve, reject) => {
            const child = spawn(command, args, { cwd, stdio: 'inherit', shell: true });
            child.on('close', (code) => {
                if (code === 0) {
                    resolve();
                }
                else {
                    reject(new Error(`${command} install failed with code ${code}`));
                }
            });
            child.on('error', (err) => {
                reject(err);
            });
        });
    }
}
