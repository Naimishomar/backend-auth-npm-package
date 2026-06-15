#!/usr/bin/env node
import { Command } from 'commander';
import { runInit } from './init.js';
import { runAdd } from './add.js';
const program = new Command();
program
    .name('backend-auth')
    .description('Universal Authentication Generator')
    .version('1.0.0');
program
    .command('init')
    .description('Initialize a new backend-auth project')
    .argument('[project-name]', 'Name of the project')
    .action((projectName) => {
    runInit(projectName);
});
program
    .command('add')
    .description('Add a feature to an existing backend-auth project')
    .argument('[feature]', 'Feature to add (e.g. otp, roles)')
    .action((feature) => {
    runAdd(feature);
});
program.parse(process.argv);
