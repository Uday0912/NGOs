const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const NGO = require('../models/NGO');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const Transaction = require('../models/Transaction');
require('dotenv').config();

const seedData = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/connect');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await NGO.deleteMany({});
    await Campaign.deleteMany({});
    await Donation.deleteMany({});
    await Transaction.deleteMany({});

    // Create Admin User
    console.log('👤 Creating admin user...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'admin',
      phone: '1234567890'
    });
    console.log('✅ Admin created:', admin.email);

    // Create NGOs
    console.log('🏢 Creating NGOs...');
    const ngos = [];
    
    const ngo1 = await NGO.create({
      name: 'Education for All Foundation',
      registrationNumber: 'REG001',
      panNumber: 'PAN001',
      licenseNumber: 'LIC001',
      description: 'Providing quality education to underprivileged children across India',
      address: '123 Education Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      website: 'https://educationforall.org',
      documents: {
        registration: 'docs/reg1.pdf',
        pan: 'docs/pan1.pdf',
        license: 'docs/lic1.pdf'
      },
      status: 'verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      transparencyScore: 85,
      riskScore: 15,
      totalFundsReceived: 500000,
      totalFundsUsed: 420000
    });

    const ngo2 = await NGO.create({
      name: 'Healthcare Hope',
      registrationNumber: 'REG002',
      panNumber: 'PAN002',
      licenseNumber: 'LIC002',
      description: 'Free medical care and health services for rural communities',
      address: '456 Health Avenue',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110001',
      website: 'https://healthcarehope.org',
      documents: {
        registration: 'docs/reg2.pdf',
        pan: 'docs/pan2.pdf',
        license: 'docs/lic2.pdf'
      },
      status: 'verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      transparencyScore: 90,
      riskScore: 10,
      totalFundsReceived: 750000,
      totalFundsUsed: 600000
    });

    const ngo3 = await NGO.create({
      name: 'Food for Everyone',
      registrationNumber: 'REG003',
      panNumber: 'PAN003',
      licenseNumber: 'LIC003',
      description: 'Fighting hunger by providing meals to those in need',
      address: '789 Food Lane',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560001',
      website: 'https://foodforeveryone.org',
      documents: {
        registration: 'docs/reg3.pdf',
        pan: 'docs/pan3.pdf',
        license: 'docs/lic3.pdf'
      },
      status: 'verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      transparencyScore: 78,
      riskScore: 22,
      totalFundsReceived: 300000,
      totalFundsUsed: 250000
    });

    ngos.push(ngo1, ngo2, ngo3);
    console.log('✅ NGOs created:', ngos.length);

    // Create NGO Users
    console.log('👥 Creating NGO users...');
    const ngoUsers = [];
    for (const ngo of ngos) {
      const password = await bcrypt.hash('ngo123', 10);
      const user = await User.create({
        name: `${ngo.name} User`,
        email: `${ngo.name.toLowerCase().replace(/\s+/g, '')}@example.com`,
        password: password,
        role: 'ngo',
        phone: '9876543210',
        ngoId: ngo._id
      });
      ngoUsers.push(user);
    }
    console.log('✅ NGO users created:', ngoUsers.length);

    // Create Donor Users
    console.log('💝 Creating donor users...');
    const donorPassword = await bcrypt.hash('donor123', 10);
    const donor1 = await User.create({
      name: 'John Doe',
      email: 'donor@example.com',
      password: donorPassword,
      role: 'donor',
      phone: '9876543211',
      address: '123 Donor Street'
    });

    const donor2 = await User.create({
      name: 'Jane Smith',
      email: 'donor2@example.com',
      password: donorPassword,
      role: 'donor',
      phone: '9876543212',
      address: '456 Donor Avenue'
    });
    console.log('✅ Donors created: 2');

    // Create Campaigns
    console.log('📢 Creating campaigns...');
    const campaigns = [];

    const campaign1 = await Campaign.create({
      title: 'Build Schools in Rural Areas',
      description: 'Help us build 10 new schools in rural villages to provide quality education to 1000+ children. Your donation will go towards infrastructure, books, and teacher salaries.',
      ngo: ngo1._id,
      targetAmount: 2000000,
      currentAmount: 1200000,
      status: 'active',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      category: 'Education',
      impactMetrics: {
        peopleHelped: 850,
        resourcesDistributed: '5 Schools Built, 500 Books Distributed'
      }
    });

    const campaign2 = await Campaign.create({
      title: 'Free Medical Camps 2024',
      description: 'Organizing 50 free medical camps across rural India. Providing health checkups, medicines, and awareness programs to underserved communities.',
      ngo: ngo2._id,
      targetAmount: 1500000,
      currentAmount: 950000,
      status: 'active',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-11-30'),
      category: 'Healthcare',
      impactMetrics: {
        peopleHelped: 2500,
        resourcesDistributed: '30 Medical Camps Completed, 5000+ Patients Treated'
      }
    });

    const campaign3 = await Campaign.create({
      title: 'Feed 10,000 Families',
      description: 'Providing nutritious meals to 10,000 families in need. Each donation feeds a family for a month with essential food items.',
      ngo: ngo3._id,
      targetAmount: 1000000,
      currentAmount: 650000,
      status: 'active',
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-10-31'),
      category: 'Food',
      impactMetrics: {
        peopleHelped: 7200,
        resourcesDistributed: '7200 Families Fed, 50000+ Meals Distributed'
      }
    });

    campaigns.push(campaign1, campaign2, campaign3);
    console.log('✅ Campaigns created:', campaigns.length);

    // Create Donations
    console.log('💰 Creating donations...');
    const donations = [];

    // Donations for Campaign 1
    for (let i = 0; i < 5; i++) {
      const donation = await Donation.create({
        donor: donor1._id,
        campaign: campaign1._id,
        ngo: ngo1._id,
        amount: 5000 + (i * 1000),
        status: i < 3 ? 'used' : i === 3 ? 'allocated' : 'received',
        paymentMethod: 'card',
        transactionId: `TXN${Date.now()}${i}`,
        donatedAt: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000),
        allocatedAt: i < 3 ? new Date(Date.now() - i * 5 * 24 * 60 * 60 * 1000) : null,
        usedAt: i < 3 ? new Date(Date.now() - i * 3 * 24 * 60 * 60 * 1000) : null
      });
      donations.push(donation);
    }

    // Donations for Campaign 2
    for (let i = 0; i < 4; i++) {
      const donation = await Donation.create({
        donor: i < 2 ? donor1._id : donor2._id,
        campaign: campaign2._id,
        ngo: ngo2._id,
        amount: 8000 + (i * 2000),
        status: i < 2 ? 'used' : 'allocated',
        paymentMethod: 'upi',
        transactionId: `TXN${Date.now()}${i + 10}`,
        donatedAt: new Date(Date.now() - i * 10 * 24 * 60 * 60 * 1000),
        allocatedAt: new Date(Date.now() - i * 8 * 24 * 60 * 60 * 1000),
        usedAt: i < 2 ? new Date(Date.now() - i * 5 * 24 * 60 * 60 * 1000) : null
      });
      donations.push(donation);
    }

    // Donations for Campaign 3
    for (let i = 0; i < 3; i++) {
      const donation = await Donation.create({
        donor: donor2._id,
        campaign: campaign3._id,
        ngo: ngo3._id,
        amount: 3000 + (i * 1500),
        status: 'received',
        paymentMethod: 'netbanking',
        transactionId: `TXN${Date.now()}${i + 20}`,
        donatedAt: new Date(Date.now() - i * 3 * 24 * 60 * 60 * 1000)
      });
      donations.push(donation);
    }

    console.log('✅ Donations created:', donations.length);

    // Create Transactions
    console.log('📝 Creating transactions...');
    const transactions = [];

    // Transactions for Campaign 1
    const txn1 = await Transaction.create({
      ngo: ngo1._id,
      campaign: campaign1._id,
      amount: 25000,
      description: 'Construction materials for School Building A',
      category: 'Education',
      peopleHelped: 150,
      location: 'Village A, Maharashtra',
      status: 'approved',
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    });

    const txn2 = await Transaction.create({
      ngo: ngo1._id,
      campaign: campaign1._id,
      amount: 20000,
      description: 'Purchase of books and stationery',
      category: 'Education',
      peopleHelped: 200,
      location: 'Village B, Maharashtra',
      status: 'approved',
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
    });

    // Transactions for Campaign 2
    const txn3 = await Transaction.create({
      ngo: ngo2._id,
      campaign: campaign2._id,
      amount: 50000,
      description: 'Medical supplies and medicines for health camp',
      category: 'Medical',
      peopleHelped: 500,
      location: 'Rural Delhi',
      status: 'approved',
      createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000)
    });

    const txn4 = await Transaction.create({
      ngo: ngo2._id,
      campaign: campaign2._id,
      amount: 30000,
      description: 'Doctor consultation fees and staff salaries',
      category: 'Medical',
      peopleHelped: 400,
      location: 'Rural Delhi',
      status: 'approved',
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
    });

    // Transactions for Campaign 3
    const txn5 = await Transaction.create({
      ngo: ngo3._id,
      campaign: campaign3._id,
      amount: 40000,
      description: 'Food supplies - Rice, Dal, Vegetables',
      category: 'Food',
      peopleHelped: 800,
      location: 'Bangalore Slums',
      status: 'approved',
      createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000)
    });

    transactions.push(txn1, txn2, txn3, txn4, txn5);
    console.log('✅ Transactions created:', transactions.length);

    console.log('\n🎉 Seed data created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👨‍💼 Admin:');
    console.log('   Email: admin@example.com');
    console.log('   Password: admin123');
    console.log('\n💝 Donor:');
    console.log('   Email: donor@example.com');
    console.log('   Password: donor123');
    console.log('\n🏢 NGO Users:');
    ngos.forEach((ngo, i) => {
      console.log(`   ${i + 1}. ${ngo.name}`);
      console.log(`      Email: ${ngoUsers[i].email}`);
      console.log(`      Password: ngo123`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();

