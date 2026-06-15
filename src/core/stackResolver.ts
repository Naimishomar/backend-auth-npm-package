import path from 'path';
import { StackSelection } from '../registry/stacks.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class StackResolver {
  /**
   * Resolves the absolute path to the base template directory for a given stack.
   */
  static resolveTemplatePath(selection: StackSelection): string {
    // Templates are stored in: src/templates/<framework>/<database>/<orm>/base
    // Example: src/templates/express/mongodb/mongoose/base
    // Note: If running from dist/, the path needs to go back up or templates need to be copied.
    // Assuming templates are in the project root under src/templates during dev,
    // and dist/templates during prod. We'll resolve relative to this file's ___dirname.
    
    // Core structure logic:
    let templateDir = path.join(
      __dirname, 
      '..', 
      'templates', 
      selection.framework, 
      selection.database, 
      selection.orm, 
      'base'
    );

    return templateDir;
  }

  /**
   * Resolves the absolute path to a feature template directory for a given stack and feature.
   */
  static resolveFeaturePath(selection: StackSelection, featureId: string): string {
    return path.join(
      __dirname, 
      '..', 
      'templates', 
      selection.framework, 
      selection.database, 
      selection.orm, 
      featureId
    );
  }
}
