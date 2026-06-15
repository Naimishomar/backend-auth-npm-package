import { FileWriter } from './fileWriter.js';
import path from 'path';

export class TemplateEngine {
  /**
   * Generates a project base using a specific template.
   */
  static async generateBaseProject(templatePath: string, targetPath: string, variables: Record<string, string>): Promise<void> {
    await FileWriter.copyDirectorySafe(templatePath, targetPath, variables);
  }

  /**
   * Injects a feature module into an existing project.
   */
  static async injectFeature(featureTemplatePath: string, targetPath: string, variables: Record<string, string>): Promise<void> {
    // For now, injectFeature simply copies the feature's template directory over the target path.
    // In a more advanced implementation, it might need to merge files (e.g., append routes to index.ts).
    // The current design specifies copying template files.
    await FileWriter.copyDirectorySafe(featureTemplatePath, targetPath, variables);
  }
}
