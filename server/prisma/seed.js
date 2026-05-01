const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.expense.deleteMany();
  await prisma.user.deleteMany();

  // Create demo users
  const passwordHash = await bcrypt.hash('password123', 12);

  const user1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'jane@example.com',
      passwordHash,
    },
  });

  console.log('✅ Created users:', user1.email, user2.email);

  // Generate expenses for the last 6 months
  const categories = ['FOOD', 'TRANSPORT', 'SHOPPING', 'HEALTH', 'ENTERTAINMENT', 'UTILITIES', 'OTHER'];

  const descriptions = {
    FOOD: ['Grocery shopping', 'Restaurant dinner', 'Coffee shop', 'Lunch at work', 'Takeout order', 'Bakery items'],
    TRANSPORT: ['Uber ride', 'Gas station', 'Metro pass', 'Bus ticket', 'Parking fee', 'Car maintenance'],
    SHOPPING: ['New shoes', 'Electronics store', 'Amazon order', 'Clothing', 'Home decor', 'Gift purchase'],
    HEALTH: ['Pharmacy', 'Gym membership', 'Doctor visit', 'Vitamins', 'Dental checkup', 'Eye exam'],
    ENTERTAINMENT: ['Movie tickets', 'Netflix subscription', 'Concert tickets', 'Gaming', 'Books', 'Spotify'],
    UTILITIES: ['Electricity bill', 'Water bill', 'Internet bill', 'Phone bill', 'Gas bill', 'Trash service'],
    OTHER: ['Haircut', 'Dry cleaning', 'Pet supplies', 'Donation', 'Office supplies', 'Miscellaneous'],
  };

  const amountRanges = {
    FOOD: [5, 120],
    TRANSPORT: [3, 80],
    SHOPPING: [15, 300],
    HEALTH: [10, 200],
    ENTERTAINMENT: [8, 100],
    UTILITIES: [30, 150],
    OTHER: [5, 100],
  };

  const expenses = [];
  const now = new Date();

  for (let monthOffset = 0; monthOffset < 6; monthOffset++) {
    const expensesPerMonth = Math.floor(Math.random() * 5) + 5; // 5-9 expenses per month

    for (let i = 0; i < expensesPerMonth; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const [min, max] = amountRanges[category];
      const amount = parseFloat((Math.random() * (max - min) + min).toFixed(2));
      const descs = descriptions[category];
      const description = descs[Math.floor(Math.random() * descs.length)];

      const date = new Date(now.getFullYear(), now.getMonth() - monthOffset, Math.floor(Math.random() * 28) + 1);

      expenses.push({
        amount,
        category,
        date,
        description,
        userId: Math.random() > 0.3 ? user1.id : user2.id, // 70% to user1
      });
    }
  }

  await prisma.expense.createMany({ data: expenses });

  console.log(`✅ Created ${expenses.length} sample expenses`);
  console.log('\n📋 Demo credentials:');
  console.log('   Email: john@example.com');
  console.log('   Password: password123');
  console.log('\n   Email: jane@example.com');
  console.log('   Password: password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
