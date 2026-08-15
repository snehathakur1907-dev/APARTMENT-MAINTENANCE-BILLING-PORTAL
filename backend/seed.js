const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Resident = require('./models/Resident');
const Apartment = require('./models/Apartment');
const MaintenanceInvoice = require('./models/MaintenanceInvoice');
const Payment = require('./models/Payment');
const Complaint = require('./models/Complaint');
const Notice = require('./models/Notice');
const ApartmentFee = require('./models/ApartmentFee');

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      Payment.deleteMany({}),
      MaintenanceInvoice.deleteMany({}),
      Complaint.deleteMany({}),
      Notice.deleteMany({}),
      ApartmentFee.deleteMany({}),
      Apartment.deleteMany({}),
      Resident.deleteMany({}),
    ]);

    const admin = await Resident.create({
      name: 'Admin User',
      email: 'admin@portal.com',
      password: 'Admin@1234',
      role: 'admin',
    });

    const residentSeeds = [
      {
        name: 'Ravi Kumar',
        email: 'ravi@portal.com',
        password: 'Ravi@1234',
        apartmentNumber: 'A-101',
        contactDetails: '+91-9876500011',
        buildingBlock: 'A',
      },
      {
        name: 'Priya Sharma',
        email: 'priya@portal.com',
        password: 'Priya@1234',
        apartmentNumber: 'B-202',
        contactDetails: '+91-9876500022',
        buildingBlock: 'B',
      },
      {
        name: 'Arjun Mehta',
        email: 'arjun@portal.com',
        password: 'Arjun@1234',
        apartmentNumber: 'C-303',
        contactDetails: '+91-9876500033',
        buildingBlock: 'C',
      },
    ];

    const residents = await Promise.all(residentSeeds.map((resident) => Resident.create(resident)));

    const apartments = residents.map((resident, index) => ({
      apartmentNumber: resident.apartmentNumber,
      buildingBlock: residentSeeds[index].buildingBlock,
      ownerId: resident._id,
    }));

    await Apartment.insertMany(apartments);

    await ApartmentFee.insertMany([
      { feeLabel: '1BHK', amount: 1500, buildingBlock: '' },
      { feeLabel: '2BHK', amount: 2500, buildingBlock: '' },
    ]);
    const feeTypes = await ApartmentFee.find().sort({ amount: 1 });
    const oneBhkFee = feeTypes.find((fee) => fee.feeLabel === '1BHK');
    const twoBhkFee = feeTypes.find((fee) => fee.feeLabel === '2BHK');

    if (residents[0] && oneBhkFee) {
      residents[0].assignedFeeType = oneBhkFee._id;
      await residents[0].save();
    }

    for (const resident of residents.slice(1)) {
      if (twoBhkFee) {
        resident.assignedFeeType = twoBhkFee._id;
        await resident.save();
      }
    }

    const invoiceDocs = [];
    const paymentDocs = [];
    const complaintDocs = [];

    residents.forEach((resident) => {
      const paidInvoice = {
        residentId: resident._id,
        amount: 2500,
        dueDate: new Date('2026-04-10'),
        paymentStatus: 'paid',
        createdAt: new Date('2026-04-01'),
        month: '2025-05',
        feeType: '2BHK',
      };

      const pendingInvoice = {
        residentId: resident._id,
        amount: 2600,
        dueDate: new Date('2026-05-10'),
        paymentStatus: 'pending',
        createdAt: new Date('2026-05-01'),
        month: '2025-05',
        feeType: '2BHK',
      };

      invoiceDocs.push(paidInvoice, pendingInvoice);
      complaintDocs.push({
        residentId: resident._id,
        subject: 'Sample Issue',
        subcategory: 'Water Leakage',
        complaintDescription: `Maintenance request submitted by ${resident.name} regarding common area upkeep.`,
        status: 'open',
        createdAt: new Date(),
      });
    });

    const createdInvoices = await MaintenanceInvoice.insertMany(invoiceDocs);

    residents.forEach((resident) => {
      const paidInvoice = createdInvoices.find(
        (invoice) =>
          String(invoice.residentId) === String(resident._id) && invoice.paymentStatus === 'paid'
      );

      paymentDocs.push({
        invoiceId: paidInvoice._id,
        paymentDate: new Date('2026-04-05'),
        amountPaid: paidInvoice.amount,
      });
    });

    await Payment.insertMany(paymentDocs);
    await Complaint.insertMany(complaintDocs);

    await Notice.insertMany([
      {
        title: 'Water Tank Cleaning Schedule',
        content:
          'The overhead water tanks will be cleaned this Sunday from 10:00 AM to 1:00 PM. Please store enough water in advance.',
        postedBy: admin._id,
        createdAt: new Date(),
      },
      {
        title: 'Monthly Association Meeting',
        content:
          'All residents are invited to the monthly association meeting on Saturday at 6:30 PM in the clubhouse conference hall.',
        postedBy: admin._id,
        createdAt: new Date(),
      },
    ]);

    console.log(`
=============================================
  SEEDING COMPLETE — TEST CREDENTIALS
=============================================

  ADMIN LOGIN
  Email   : admin@portal.com
  Password: Admin@1234

  RESIDENT LOGINS
  Email   : ravi@portal.com    | Password: Ravi@1234
  Email   : priya@portal.com   | Password: Priya@1234
  Email   : arjun@portal.com   | Password: Arjun@1234

  Run frontend at  : http://localhost:5173
  Run backend at   : http://localhost:5000
  Health check     : http://localhost:5000/api/health
=============================================
`);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  }
};

seedDatabase().finally(async () => {
  await mongoose.connection.close();
});
