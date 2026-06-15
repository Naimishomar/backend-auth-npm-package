import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

const port = process.env.PORT || '{{PORT}}';

async function startServer() {
  try {
    await prisma.$connect();
    console.log('PostgreSQL connected via Prisma');
    
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
