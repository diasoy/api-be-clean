import { PrismaClient } from '../generated/prisma/index.js';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';
import 'dotenv/config';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('⏳ Memulai proses seeding...');

  // Bersihkan data yang ada (urutan penting karena foreign key constraints)
  console.log('🗑️  Membersihkan data lama...');
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.service.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  console.log('✅ Data lama berhasil dihapus');

  // Hash password untuk semua user
  const hashedPassword = await bcrypt.hash('password123', 10);

  const cashier3 = await prisma.user.create({
    data: {
      fullName: 'Admin Laundry',
      username: 'admin',
      passwordHash: hashedPassword,
      isActive: true,
    },
  });
  console.log(`✅ Berhasil membuat user: ${cashier3.username}`);

  // 2. Buat Data Layanan Laundry (Service) - Lebih Lengkap
  const service1 = await prisma.service.create({
    data: {
      name: 'Cuci Komplit (Cuci + Setrika)',
      unitType: 'KG',
      pricePerUnit: 7000,
      isActive: true,
    },
  });

  const service2 = await prisma.service.create({
    data: {
      name: 'Setrika Saja',
      unitType: 'KG',
      pricePerUnit: 5000,
      isActive: true,
    },
  });

  const service3 = await prisma.service.create({
    data: {
      name: 'Cuci Sepatu Sneaker',
      unitType: 'PCS',
      pricePerUnit: 35000,
      isActive: true,
    },
  });

  const service4 = await prisma.service.create({
    data: {
      name: 'Cuci Kering',
      unitType: 'KG',
      pricePerUnit: 6000,
      isActive: true,
    },
  });

  const service5 = await prisma.service.create({
    data: {
      name: 'Cuci Express (1 Hari)',
      unitType: 'KG',
      pricePerUnit: 12000,
      isActive: true,
    },
  });

  const service6 = await prisma.service.create({
    data: {
      name: 'Cuci Tas',
      unitType: 'PCS',
      pricePerUnit: 40000,
      isActive: true,
    },
  });

  const service7 = await prisma.service.create({
    data: {
      name: 'Cuci Boneka',
      unitType: 'PCS',
      pricePerUnit: 25000,
      isActive: true,
    },
  });

  const service8 = await prisma.service.create({
    data: {
      name: 'Cuci Karpet',
      unitType: 'KG',
      pricePerUnit: 15000,
      isActive: true,
    },
  });

  const service9 = await prisma.service.create({
    data: {
      name: 'Cuci Selimut Besar',
      unitType: 'PCS',
      pricePerUnit: 50000,
      isActive: true,
    },
  });

  const service10 = await prisma.service.create({
    data: {
      name: 'Dry Clean',
      unitType: 'PCS',
      pricePerUnit: 75000,
      isActive: false, // Service tidak aktif
    },
  });

  console.log(`✅ Berhasil membuat 10 layanan laundry.`);

  // 3. Buat Data Pelanggan (Customer) - Lebih Banyak
  const customer1 = await prisma.customer.create({
    data: {
      name: 'Andi Dermawan',
      phoneNumber: '081234567890',
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: 'Rina Kusuma',
      phoneNumber: '082345678901',
    },
  });

  const customer3 = await prisma.customer.create({
    data: {
      name: 'Joko Widodo',
      phoneNumber: '083456789012',
    },
  });

  const customer4 = await prisma.customer.create({
    data: {
      name: 'Maya Sari',
      phoneNumber: '084567890123',
    },
  });

  const customer5 = await prisma.customer.create({
    data: {
      name: 'Arif Rahman',
      phoneNumber: '085678901234',
    },
  });

  const customer6 = await prisma.customer.create({
    data: {
      name: 'Customer Walk-in',
      phoneNumber: null, // Pelanggan tanpa nomor telepon
    },
  });

  const customer7 = await prisma.customer.create({
    data: {
      name: 'Fitri Handayani',
      phoneNumber: '086789012345',
    },
  });

  const customer8 = await prisma.customer.create({
    data: {
      name: 'Rudi Hermawan',
      phoneNumber: '087890123456',
    },
  });

  console.log(`✅ Berhasil membuat 8 pelanggan.`);

  // Order 7 - PAID CASH dengan multiple items
  const order7 = await prisma.order.create({
    data: {
      receiptNumber: 'LND-20260211-0007',
      cashierId: cashier3.id,
      customerId: customer7.id,
      customerName: customer7.name,
      paymentStatus: 'PAID',
      paymentMethod: 'CASH',
      totalAmount: 145000,
      amountPaid: 150000,
      changeAmount: 5000,
      items: {
        create: [
          {
            serviceId: service9.id,
            quantity: 2,
            priceAtTime: 50000,
            subtotal: 100000,
          },
          {
            serviceId: service6.id,
            quantity: 1,
            priceAtTime: 40000,
            subtotal: 40000,
          },
          {
            serviceId: service2.id,
            quantity: 1,
            priceAtTime: 5000,
            subtotal: 5000,
          },
        ],
      },
    },
  });
  console.log(`✅ Berhasil membuat order: ${order7.receiptNumber}`);

  const order10 = await prisma.order.create({
    data: {
      receiptNumber: 'LND-20260211-0010',
      cashierId: cashier3.id,
      customerId: customer1.id,
      customerName: customer1.name,
      paymentStatus: 'PAID',
      paymentMethod: 'QRIS',
      totalAmount: 60000,
      amountPaid: 60000,
      changeAmount: 0,
      items: {
        create: [
          {
            serviceId: service8.id,
            quantity: 4,
            priceAtTime: 15000,
            subtotal: 60000,
          },
        ],
      },
    },
  });
  console.log(`✅ Berhasil membuat order: ${order10.receiptNumber}`);

  console.log('\n📊 Ringkasan Seed Data:');
  console.log(`   - ${await prisma.user.count()} kasir/users`);
  console.log(`   - ${await prisma.customer.count()} pelanggan`);
  console.log(`   - ${await prisma.service.count()} layanan laundry`);
  console.log(`   - ${await prisma.order.count()} pesanan`);
  console.log(`   - ${await prisma.orderItem.count()} item pesanan`);
  console.log('\n🎉 Seeding selesai!');
}

main()
  .catch((e) => {
    console.error('❌ Terjadi kesalahan saat seeding:');
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    // Putuskan koneksi database dengan aman
    await prisma.$disconnect();
    await pool.end();
  });