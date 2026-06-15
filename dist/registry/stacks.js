export const frameworks = [
    { id: 'express', name: 'Express.js' }
];
export const languages = {
    express: [
        { id: 'typescript', name: 'TypeScript' },
        { id: 'javascript', name: 'JavaScript' }
    ]
};
export const databases = [
    { id: 'mongodb', name: 'MongoDB' },
    { id: 'postgresql', name: 'PostgreSQL' }
];
export const orms = {
    mongodb: [
        { id: 'mongoose', name: 'Mongoose' },
        { id: 'prisma', name: 'Prisma' }
    ],
    postgresql: [
        { id: 'prisma', name: 'Prisma' }
    ]
};
export const authStrategies = [
    { id: 'jwt', name: 'JWT Access Token' },
    { id: 'refresh', name: 'Refresh Token' },
    { id: 'session', name: 'Session Authentication' },
    { id: 'oauth', name: 'OAuth' }
];
