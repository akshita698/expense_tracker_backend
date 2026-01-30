import 'dotenv/config';
import { MongoClient, ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import config from '../config.js';

// Sample data
const sampleUsers = [
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const categories = [
  'Food & Drinks',
  'Shopping',
  'Housing',
  'Transportation',
  'Vehicle',
  'Entertainment',
  'Communication',
  'Income',
  'Other'
];

// Generate random date within last 30 days
function randomDate() {
  const now = new Date();
  const past = new Date();
  past.setDate(now.getDate() - 30);
  return new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()));
}

// Generate sample expenses
function generateExpenses(userId, count = 50) {
  const expenses = [];
  
  for (let i = 0; i < count; i++) {
    const isIncome = Math.random() > 0.8; // 20% chance of being income
    const amount = isIncome 
      ? Math.floor(Math.random() * 2000) + 100 // $100 - $2,100
      : Math.floor(Math.random() * 500) + 1;  // $1 - $500
    
    expenses.push({
      name: isIncome 
        ? `Income ${i + 1}` 
        : `Expense ${i + 1}`,
      amount: isIncome ? amount : -amount, // Negative for expenses
      category: categories[Math.floor(Math.random() * categories.length)],
      date: randomDate(),
      userId: new ObjectId(userId),
      notes: Math.random() > 0.7 ? `Note for transaction ${i + 1}` : undefined,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  
  return expenses;
}

async function seedDatabase() {
  const client = new MongoClient(config.mongoUri);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db();
    
    // Clear existing data
    await db.collection('users').deleteMany({});
    await db.collection('items').deleteMany({});
    
    console.log('Cleared existing data');
    
    // Insert users
    const hashedUsers = await Promise.all(sampleUsers.map(async user => ({
      ...user,
      password: await bcrypt.hash(user.password, 12)
    })));
    
    const usersResult = await db.collection('users').insertMany(hashedUsers);
    console.log(`Inserted ${usersResult.insertedCount} users`);
    
    // Generate and insert expenses for each user
    const userIds = Object.values(usersResult.insertedIds);
    
    for (const userId of userIds) {
      const expenses = generateExpenses(userId, 50); // 50 expenses per user
      const expensesResult = await db.collection('items').insertMany(expenses);
      console.log(`Inserted ${expensesResult.insertedCount} expenses for user ${userId}`);
    }
    
    console.log('Database seeded successfully!');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('MongoDB connection closed');
  }
}

seedDatabase();
