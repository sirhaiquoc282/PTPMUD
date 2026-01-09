import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create default admin user
  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@hotel.com' },
  });

  if (!existingAdmin) {
    const adminPassword = await bcrypt.hash('Admin123!', 10);
    const admin = await prisma.user.create({
      data: {
        email: 'admin@hotel.com',
        passwordHash: adminPassword,
        role: 'SuperAdmin',
      },
    });
    console.log('✅ Created admin user:', admin.email);
  } else {
    console.log('✅ Admin user already exists');
  }

  // Create room types (check if they exist first)
  const existingRoomTypes = await prisma.roomType.findMany();
  
  if (existingRoomTypes.length === 0) {
    const roomTypes = await Promise.all([
      prisma.roomType.create({
        data: {
          name: 'Standard',
          basePrice: 100,
          capacity: 2,
        },
      }),
      prisma.roomType.create({
        data: {
          name: 'Deluxe',
          basePrice: 150,
          capacity: 2,
        },
      }),
      prisma.roomType.create({
        data: {
          name: 'Suite',
          basePrice: 250,
          capacity: 4,
        },
      }),
      prisma.roomType.create({
        data: {
          name: 'Presidential',
          basePrice: 500,
          capacity: 6,
        },
      }),
    ]);
    console.log('✅ Created room types:', roomTypes.length);
  } else {
    console.log('✅ Room types already exist');
  }

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

