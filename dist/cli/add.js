import { select } from '@inquirer/prompts';
import { FeatureGenerator } from '../generators/featureGenerator.js';
import { availableFeatures } from '../registry/features.js';
export async function runAdd(featureIdArg) {
    let featureId = featureIdArg;
    if (!featureId) {
        featureId = await select({
            message: 'Select a feature to add:',
            choices: availableFeatures.map(f => ({ name: `${f.name} - ${f.description}`, value: f.id }))
        });
    }
    const targetDir = process.cwd();
    await FeatureGenerator.inject(featureId, targetDir);
}
