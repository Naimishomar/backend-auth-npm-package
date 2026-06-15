import { ProjectGenerator } from './src/generators/projectGenerator.js';
import path from 'path';

async function test() {
  await ProjectGenerator.generate({
    projectName: 'my-test-app',
    targetDir: path.join(process.cwd(), 'my-test-app'),
    selection: {
      framework: 'express',
      language: 'typescript',
      database: 'mongodb',
      orm: 'mongoose',
      authStrategies: ['jwt']
    }
  });
}

test();
