import { input, select, checkbox } from '@inquirer/prompts';
import { ProjectGenerator } from '../generators/projectGenerator.js';
import { frameworks, languages, databases, orms, authStrategies } from '../registry/stacks.js';
import path from 'path';
export async function runInit(projectNameArg) {
    let projectName = projectNameArg;
    if (!projectName) {
        projectName = await input({
            message: 'What is your project named?',
            default: 'backend-auth-app',
            validate: (value) => value.trim().length > 0 || 'Project name cannot be empty.'
        });
    }
    const framework = await select({
        message: 'Select a framework:',
        choices: frameworks.map(f => ({ name: f.name, value: f.id }))
    });
    const languageOptions = languages[framework] || [{ id: 'javascript', name: 'JavaScript' }];
    let language = languageOptions[0].id;
    if (languageOptions.length > 1) {
        language = await select({
            message: 'Select a language:',
            choices: languageOptions.map(l => ({ name: l.name, value: l.id }))
        });
    }
    const database = await select({
        message: 'Select a database:',
        choices: databases.map(d => ({ name: d.name, value: d.id }))
    });
    const ormOptions = orms[database] || [{ id: 'none', name: 'None' }];
    let orm = ormOptions[0].id;
    if (ormOptions.length > 1) {
        orm = await select({
            message: 'Select an ORM / ODM:',
            choices: ormOptions.map(o => ({ name: o.name, value: o.id }))
        });
    }
    const selectedAuth = await checkbox({
        message: 'Select Authentication Strategies:',
        choices: authStrategies.map(a => ({ name: a.name, value: a.id })),
        required: true
    });
    const selection = {
        framework,
        language,
        database,
        orm,
        authStrategies: selectedAuth
    };
    const targetDir = path.join(process.cwd(), projectName);
    const options = {
        projectName: projectName,
        targetDir,
        selection
    };
    await ProjectGenerator.generate(options);
}
