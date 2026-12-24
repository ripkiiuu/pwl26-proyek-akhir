// Satu PrismaClient dipakai bersama oleh seluruh aplikasi.
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
