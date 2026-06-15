import path from 'path';
import fs from 'fs-extra';
import chalk from 'chalk';
import ora from 'ora';
import { StackResolver } from '../core/stackResolver.js';
import { TemplateEngine } from '../core/templateEngine.js';
import { DependencyInstaller } from '../core/dependencyInstaller.js';
import crypto from 'crypto';
export class ProjectGenerator {
    static async generate(options) {
        console.log(chalk.blue(`\n🚀 Initializing backend-auth Project: ${chalk.bold(options.projectName)}`));
        console.log(chalk.gray('--------------------------------------------------'));
        const spinner = ora('Resolving templates...').start();
        try {
            const templatePath = StackResolver.resolveTemplatePath(options.selection);
            if (!(await fs.pathExists(templatePath))) {
                spinner.fail(`Template not found for stack: ${options.selection.framework} + ${options.selection.database} + ${options.selection.orm}`);
                console.log(chalk.yellow(`Expected path: ${templatePath}`));
                return;
            }
            spinner.text = 'Copying project files...';
            const variables = {
                PROJECT_NAME: options.projectName,
                JWT_SECRET: crypto.randomBytes(32).toString('hex'),
                PORT: '3000',
                DATABASE_URL: this.getDefaultDbUrl(options.selection.database)
            };
            await TemplateEngine.generateBaseProject(templatePath, options.targetDir, variables);
            spinner.succeed('Project files copied successfully.');
            if (options.selection.language === 'javascript') {
                spinner.start('Transpiling TypeScript to JavaScript...');
                // We run tsc to transpile the project to JavaScript
                const execa = (await import('child_process')).execSync;
                try {
                    // Run standard tsc to compile everything into the dist folder as defined in tsconfig
                    execa('npx tsc', { cwd: options.targetDir });
                }
                catch (e) {
                    // tsc will return an error code if node_modules are not installed, 
                    // but it still successfully emits the JS files into dist. We safely ignore it.
                }
                try {
                    // Move the compiled JS files from dist/ back into src/
                    const distPath = path.join(options.targetDir, 'dist');
                    const srcPath = path.join(options.targetDir, 'src');
                    if (await fs.pathExists(distPath)) {
                        await fs.copy(distPath, srcPath, { overwrite: true });
                        await fs.remove(distPath);
                    }
                    // Delete all leftover .ts files in src
                    const glob = (await import('fs')).readdirSync(srcPath, { recursive: true });
                    for (const file of glob) {
                        if (typeof file === 'string' && file.endsWith('.ts')) {
                            await fs.remove(path.join(srcPath, file));
                        }
                    }
                    // Remove tsconfig.json
                    await fs.remove(path.join(options.targetDir, 'tsconfig.json'));
                    // Update package.json to remove TS dependencies and fix scripts
                    const pkgPath = path.join(options.targetDir, 'package.json');
                    if (await fs.pathExists(pkgPath)) {
                        const pkg = await fs.readJson(pkgPath);
                        if (pkg.scripts) {
                            pkg.scripts.start = 'node src/index.js';
                            pkg.scripts.dev = 'node --watch src/index.js';
                            delete pkg.scripts.build;
                        }
                        if (pkg.devDependencies) {
                            delete pkg.devDependencies['typescript'];
                            delete pkg.devDependencies['tsx'];
                            for (const key of Object.keys(pkg.devDependencies)) {
                                if (key.startsWith('@types/')) {
                                    delete pkg.devDependencies[key];
                                }
                            }
                        }
                        await fs.writeJson(pkgPath, pkg, { spaces: 2 });
                    }
                    spinner.succeed('Transpiled to JavaScript.');
                }
                catch (e) {
                    spinner.fail('Failed to transpile to JavaScript.');
                    console.error(e);
                }
            }
            // In a real scenario, we'd read dependencies from the template's manifest.json
            // For now, we'll hardcode some basics for the Express+Mongoose stack as a POC
            const deps = this.getDependencies(options.selection);
            // Save backend-auth configuration
            const configPath = path.join(options.targetDir, '.backend-auth.json');
            await fs.writeJson(configPath, {
                projectName: options.projectName,
                selection: options.selection,
                createdAt: new Date().toISOString()
            }, { spaces: 2 });
            if (deps.length > 0) {
                console.log(chalk.cyan('\n📦 Installing dependencies...'));
                await DependencyInstaller.install(options.targetDir, options.selection.language, deps);
                console.log(chalk.green('✔ Dependencies installed successfully.'));
            }
            console.log(chalk.green(`\n🎉 Project ${options.projectName} is ready!`));
            console.log(chalk.white(`\nNext steps:`));
            console.log(chalk.cyan(`  cd ${options.projectName}`));
            console.log(chalk.cyan(`  npm run dev\n`));
        }
        catch (error) {
            spinner.fail('An error occurred during generation.');
            console.error(chalk.red(error.message));
        }
    }
    static getDefaultDbUrl(database) {
        switch (database) {
            case 'mongodb': return 'mongodb://localhost:27017/{{PROJECT_NAME}}';
            case 'postgresql': return 'postgresql://postgres:password@localhost:5432/{{PROJECT_NAME}}';
            case 'mysql': return 'mysql://root:password@localhost:3306/{{PROJECT_NAME}}';
            case 'sqlite': return 'file:./dev.db';
            default: return '';
        }
    }
    static getDependencies(selection) {
        const deps = ['dotenv'];
        if (selection.language === 'typescript') {
            deps.push('typescript', 'tsx', '@types/node');
        }
        if (selection.framework === 'express') {
            deps.push('express', 'dotenv', 'cors', 'helmet', 'jsonwebtoken', 'bcryptjs', 'ioredis', 'nodemailer');
            if (selection.language === 'typescript') {
                deps.push('@types/express', '@types/cors', '@types/jsonwebtoken', '@types/bcryptjs', '@types/nodemailer');
            }
            if (selection.orm === 'mongoose') {
                deps.push('mongoose');
            }
            else if (selection.orm === 'prisma') {
                deps.push('@prisma/client@^6.4.1', 'prisma@^6.4.1');
            }
        }
        return deps;
    }
}
