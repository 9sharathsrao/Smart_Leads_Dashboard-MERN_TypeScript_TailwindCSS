import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import Lead from '../models/Lead';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gigflow';

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@gigflow.com',
    password: 'password123',
    role: 'admin' as const,
  },
  {
    name: 'Sales User',
    email: 'sales@gigflow.com',
    password: 'password123',
    role: 'sales' as const,
  },
];

const leadNames = [
  'Rahul Sharma', 'Priya Patel', 'Amit Verma', 'Sneha Iyer', 'Rohit Gupta',
  'Anjali Singh', 'Vikram Nair', 'Kavya Reddy', 'Arjun Mehta', 'Pooja Joshi',
  'Suresh Kumar', 'Deepika Rao', 'Manish Tiwari', 'Neha Agarwal', 'Kiran Das',
];

const statuses = ['New', 'Contacted', 'Qualified', 'Lost'] as const;
const sources = ['Website', 'Instagram', 'Referral'] as const;

const generateLeads = (adminId: string, salesId: string) =>
  leadNames.map((name, i) => ({
    name,
    email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
    status: statuses[i % statuses.length],
    source: sources[i % sources.length],
    notes: i % 3 === 0 ? `Interested in our ${i % 2 === 0 ? 'enterprise' : 'starter'} plan.` : '',
    createdBy: i % 2 === 0 ? adminId : salesId,
  }));

async function seed() {
  try {
    console.log('🌱 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected');

    // Clear existing data
    await User.deleteMany({});
    await Lead.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users (password hashing handled by model pre-save hook)
    const createdUsers = await User.create(seedUsers);
    const admin = createdUsers.find((u) => u.role === 'admin')!;
    const sales = createdUsers.find((u) => u.role === 'sales')!;
    console.log(`👤 Created ${createdUsers.length} users`);

    // Create leads
    const leads = generateLeads(admin._id.toString(), sales._id.toString());
    await Lead.create(leads);
    console.log(`📋 Created ${leads.length} leads`);

    console.log('\n✅ Seed complete!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Demo Credentials');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Admin → admin@gigflow.com');
    console.log('          password123');
    console.log('  Sales → sales@gigflow.com');
    console.log('          password123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
