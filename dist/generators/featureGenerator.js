import path from 'path';
import fs from 'fs-extra';
import chalk from 'chalk';
import ora from 'ora';
import { StackResolver } from '../core/stackResolver.js';
import { TemplateEngine } from '../core/templateEngine.js';
import { DependencyInstaller } from '../core/dependencyInstaller.js';
export class FeatureGenerator {
    static async inject(featureId, targetDir) {
        console.log(chalk.blue(`\n🚀 Injecting feature: ${chalk.bold(featureId)}`));
        console.log(chalk.gray('--------------------------------------------------'));
        const configPath = path.join(targetDir, '.backend-auth.json');
        if (!(await fs.pathExists(configPath))) {
            console.error(chalk.red('Error: .backend-auth.json not found in the current directory.'));
            console.error(chalk.yellow('Make sure you are running this command inside a backend-auth generated project.'));
            return;
        }
        const config = await fs.readJson(configPath);
        const selection = config.selection;
        const spinner = ora('Resolving feature template...').start();
        try {
            const featureTemplatePath = StackResolver.resolveFeaturePath(selection, featureId);
            if (!(await fs.pathExists(featureTemplatePath))) {
                spinner.fail(`Feature '${featureId}' is not currently supported for stack: ${selection.framework} + ${selection.database} + ${selection.orm}`);
                return;
            }
            spinner.text = 'Copying feature files...';
            // We pass the same variables to injectFeature, in a real scenario we'd ask for feature-specific prompts.
            const variables = {
                PROJECT_NAME: config.projectName
            };
            await TemplateEngine.injectFeature(featureTemplatePath, targetDir, variables);
            spinner.succeed('Feature files injected successfully.');
            // Check for manifest.json
            const manifestPath = path.join(featureTemplatePath, 'manifest.json');
            if (await fs.pathExists(manifestPath)) {
                const manifest = await fs.readJson(manifestPath);
                if (manifest.dependencies && manifest.dependencies.length > 0) {
                    console.log(chalk.cyan('\n📦 Installing feature dependencies...'));
                    await DependencyInstaller.install(targetDir, selection.language, manifest.dependencies);
                    console.log(chalk.green('✔ Dependencies installed successfully.'));
                }
                if (manifest.instructions) {
                    console.log(chalk.yellow(`\n⚠️  ACTION REQUIRED: Manual setup needed for ${featureId}`));
                    console.log(chalk.gray('--------------------------------------------------'));
                    console.log(chalk.white(manifest.instructions.join('\n')));
                    console.log(chalk.gray('--------------------------------------------------\n'));
                }
            }
            else {
                console.log(chalk.green(`\n🎉 Feature ${featureId} added successfully!`));
            }
        }
        catch (error) {
            spinner.fail('An error occurred during feature injection.');
            console.error(chalk.red(error.message));
        }
    }
}
