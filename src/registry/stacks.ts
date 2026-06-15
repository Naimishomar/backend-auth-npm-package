export interface StackOption {
  id: string;
  name: string;
}

export const frameworks: StackOption[] = [
  { id: 'express', name: 'Express.js' }
];

export const languages: Record<string, StackOption[]> = {
  express: [
    { id: 'typescript', name: 'TypeScript' },
    { id: 'javascript', name: 'JavaScript' }
  ]
};

export const databases: StackOption[] = [
  { id: 'mongodb', name: 'MongoDB' },
  { id: 'postgresql', name: 'PostgreSQL' }
];

export const orms: Record<string, StackOption[]> = {
  mongodb: [
    { id: 'mongoose', name: 'Mongoose' },
    { id: 'prisma', name: 'Prisma' }
  ],
  postgresql: [
    { id: 'prisma', name: 'Prisma' }
  ]
};

export const authStrategies: StackOption[] = [
  { id: 'jwt', name: 'JWT Access Token' },
  { id: 'refresh', name: 'Refresh Token' },
  { id: 'session', name: 'Session Authentication' },
  { id: 'oauth', name: 'OAuth' }
];

export interface StackSelection {
  framework: string;
  language: string;
  database: string;
  orm: string;
  authStrategies: string[];
}
