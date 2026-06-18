import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seed...');

  // 1. Tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'casa-mia' },
    update: {},
    create: {
      name: 'Casa Mia Restaurant',
      slug: 'casa-mia',
    },
  });
  console.log(`Tenant created/updated: ${tenant.name}`);

  // 2. Users
  const managerPassword = await bcrypt.hash('manager123', 10);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@casamia.com' },
    update: {
      hashedPassword: managerPassword,
    },
    create: {
      email: 'manager@casamia.com',
      name: 'Manager',
      hashedPassword: managerPassword,
      role: 'MANAGER',
      tenantId: tenant.id,
    },
  });
  console.log(`Manager created/updated: ${manager.email}`);

  const staffPassword = await bcrypt.hash('staff123', 10);
  const staff = await prisma.user.upsert({
    where: { email: 'staff@casamia.com' },
    update: {
      hashedPassword: staffPassword,
    },
    create: {
      email: 'staff@casamia.com',
      name: 'Staff',
      hashedPassword: staffPassword,
      role: 'STAFF',
      tenantId: tenant.id,
    },
  });
  console.log(`Staff created/updated: ${staff.email}`);

  // 3. Categories
  const categoriesData = [
    { name: 'Starters', sortOrder: 1 },
    { name: 'Mains', sortOrder: 2 },
    { name: 'Desserts', sortOrder: 3 },
    { name: 'Drinks', sortOrder: 4 },
  ];

  const categories = [];
  for (const catData of categoriesData) {
    const category = await prisma.category.upsert({
      where: {
        id: '00000000-0000-0000-0000-00000000000' + catData.sortOrder, // Hack to upsert without a unique name field on category
      },
      update: { name: catData.name, sortOrder: catData.sortOrder },
      create: {
        id: '00000000-0000-0000-0000-00000000000' + catData.sortOrder,
        name: catData.name,
        sortOrder: catData.sortOrder,
        tenantId: tenant.id,
      },
    });
    categories.push(category);
    console.log(`Category created/updated: ${category.name}`);
  }

  const [starters, mains, desserts, drinks] = categories;

  // 4. Menu Items
  const menuItemsData = [
    {
      id: 'item-1',
      name: 'Garlic Bread',
      description: 'Toasted baguette with garlic butter',
      price: 5.99,
      categoryId: starters.id,
    },
    {
      id: 'item-2',
      name: 'Bruschetta',
      description: 'Tomato, basil, and mozzarella on toasted bread',
      price: 7.99,
      categoryId: starters.id,
    },
    {
      id: 'item-3',
      name: 'Spaghetti Carbonara',
      description: 'Classic creamy pasta with pancetta',
      price: 15.99,
      categoryId: mains.id,
    },
    {
      id: 'item-4',
      name: 'Margherita Pizza',
      description: 'Wood-fired pizza with fresh basil',
      price: 13.99,
      categoryId: mains.id,
    },
    {
      id: 'item-5',
      name: 'Tiramisu',
      description: 'Traditional Italian coffee-flavored dessert',
      price: 6.99,
      categoryId: desserts.id,
    },
    {
      id: 'item-6',
      name: 'Panna Cotta',
      description: 'Sweet cream dessert with berry coulis',
      price: 7.49,
      categoryId: desserts.id,
    },
    {
      id: 'item-7',
      name: 'Coca Cola',
      description: 'Chilled 330ml can',
      price: 2.99,
      categoryId: drinks.id,
    },
    {
      id: 'item-8',
      name: 'House Red Wine',
      description: 'Glass of Italian red wine',
      price: 6.50,
      categoryId: drinks.id,
    },
  ];

  for (const itemData of menuItemsData) {
    const menuItem = await prisma.menuItem.upsert({
      where: { id: itemData.id },
      update: {
        name: itemData.name,
        description: itemData.description,
        price: itemData.price,
        categoryId: itemData.categoryId,
      },
      create: {
        id: itemData.id,
        name: itemData.name,
        description: itemData.description,
        price: itemData.price,
        categoryId: itemData.categoryId,
        tenantId: tenant.id,
      },
    });
    console.log(`Menu item created/updated: ${menuItem.name}`);
  }

  // 5. Tables
  const tablesData = [
    { id: 'table-1', label: 'Table 1', qrReference: 'TBL_1_ABC123' },
    { id: 'table-2', label: 'Table 2', qrReference: 'TBL_2_DEF456' },
    { id: 'table-3', label: 'Table 3', qrReference: 'TBL_3_GHI789' },
    { id: 'bar-1', label: 'Bar Seat 1', qrReference: 'BAR_1_JKL012' },
  ];

  for (const tableData of tablesData) {
    const table = await prisma.table.upsert({
      where: { qrReference: tableData.qrReference },
      update: { label: tableData.label },
      create: {
        id: tableData.id,
        label: tableData.label,
        qrReference: tableData.qrReference,
        tenantId: tenant.id,
      },
    });
    console.log(`Table created/updated: ${table.label}`);
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
