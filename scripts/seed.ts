import "dotenv/config";
import { connectMongo } from "../server/db/connection";
import { Appointment, Doctor, Patient, User } from "../server/models";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not set");
  await connectMongo(uri);

  await Promise.all([
    Appointment.deleteMany({}),
    Doctor.deleteMany({}),
    Patient.deleteMany({}),
    User.deleteMany({}),
  ]);

  const doctors = [
    { name: "Dr. Asha Verma", specialization: "Cardiology", clinic: "CityCare Hospital", location: "Delhi" },
    { name: "Dr. Rohit Sharma", specialization: "Pediatrics", clinic: "Arogya Multispeciality", location: "Mumbai" },
    { name: "Dr. Meera Iyer", specialization: "Orthopedics", clinic: "Satya Health Clinic", location: "Bengaluru" },
    { name: "Dr. Vikram Singh", specialization: "General Medicine", clinic: "Seva Medical Center", location: "Pune" },
    { name: "Dr. Karan Patel", specialization: "Dermatology", clinic: "CityCare Hospital", location: "Ahmedabad" },
    { name: "Dr. Sangeeta Rao", specialization: "Cardiology", clinic: "Arogya Multispeciality", location: "Hyderabad" },
    { name: "Dr. Nisha Gupta", specialization: "Pediatrics", clinic: "Satya Health Clinic", location: "Jaipur" },
    { name: "Dr. Arjun Nair", specialization: "Orthopedics", clinic: "Seva Medical Center", location: "Kochi" },
    { name: "Dr. Pooja Deshmukh", specialization: "General Medicine", clinic: "CityCare Hospital", location: "Nagpur" },
    { name: "Dr. Anil Kapoor", specialization: "Dermatology", clinic: "Arogya Multispeciality", location: "Chandigarh" },
    { name: "Dr. Ravi Chopra", specialization: "Neurology", clinic: "Advance Care", location: "Delhi" },
    { name: "Dr. Anjali Singh", specialization: "Gynecology", clinic: "Women's Health Plus", location: "Mumbai" },
    { name: "Dr. Suresh Kumar", specialization: "Ophthalmology", clinic: "Vision Care Center", location: "Bengaluru" },
    { name: "Dr. Maya Patel", specialization: "ENT", clinic: "Arogya Multispeciality", location: "Pune" },
    { name: "Dr. Harish Reddy", specialization: "Gastroenterology", clinic: "Digestive Care", location: "Hyderabad" },
  ];

  const patients = [
    "Aarav Kumar","Priya Sharma","Rohit Mehta","Kavya Joshi","Ananya Reddy","Mohit Jain","Sunita Desai",
    "Ishaan Patel","Neha Verma","Sachin Rao","Aditi Nair","Vikas Singh","Pooja Gupta","Rahul Khanna",
    "Simran Kaur","Manish Agarwal","Ritu Malhotra","Nikhil Joshi","Ananya Mukherjee","Karan Kapoor",
    "Sneha Iyer","Aakash Gupta","Swati Sharma","Harsh Vardhan","Sanya Arora","Amit Jain","Krishna Rao",
    "Divya Menon","Prateek Saxena","Rhea Desai","Vikram Rajput","Preeti Nagar","Saurav Bhat","Neelam Puri",
    "Kunal Sharma","Tanya Malik","Ashish Verma","Sneha Chatterjee","Rajesh Nair","Isha Bhatnagar","Arjun Ghosh",
    "Nisha Yadav","Sanjay Kulkarni","Priya Dutta","Anuj Singh","Sakshi Bhatt","Rohini Kale","Rishabh Arora",
    "Deepali Chopra","Sriram Agarwal"
  ];

  const reasons = [
    "Regular checkup",
    "Follow-up consultation",
    "Treatment procedure",
    "Vaccination",
    "Lab tests review",
    "Skin condition",
    "Pain management",
    "General examination",
    "Child health check",
    "Eye examination",
  ];

  const passwordHash = await bcrypt.hash("password123", 10);

  // Create doctors
  console.log("Creating doctors...");
  const doctorUsers = await Promise.all(
    doctors.map((d) =>
      User.create({
        name: d.name,
        email: d.name.replace(/\s+/g, ".").toLowerCase() + "@example.com",
        phone: "+91" + Math.random().toString().slice(2, 12),
        role: "doctor",
        passwordHash,
        isVerified: true,
      })
    )
  );

  const doctorModels = await Promise.all(
    doctorUsers.map((u, i) =>
      Doctor.create({
        userId: u._id,
        specialization: doctors[i].specialization,
        clinic: doctors[i].clinic,
        location: doctors[i].location,
        experienceYears: Math.floor(Math.random() * 20) + 3,
        ratings: Math.round((Math.random() * 2 + 3.5) * 10) / 10,
        availability: [
          { dayOfWeek: 1, start: "09:00", end: "13:00" },
          { dayOfWeek: 2, start: "15:00", end: "18:00" },
          { dayOfWeek: 3, start: "09:00", end: "13:00" },
          { dayOfWeek: 4, start: "15:00", end: "18:00" },
          { dayOfWeek: 5, start: "09:00", end: "13:00" },
        ],
      })
    )
  );

  // Create patients
  console.log("Creating patients...");
  const patientUsers = await Promise.all(
    patients.map((p, i) =>
      User.create({
        name: p,
        email: `user${i + 1}@example.com`,
        phone: "+91" + Math.random().toString().slice(2, 12),
        role: "patient",
        passwordHash,
        isVerified: true,
      })
    )
  );

  const patientModels = await Promise.all(
    patientUsers.map((u, i) =>
      Patient.create({
        userId: u._id,
        location: ["Delhi", "Mumbai", "Bengaluru", "Pune", "Hyderabad"][i % 5],
        urgencyLevel: (i % 5) + 1,
      })
    )
  );

  // Create appointments
  console.log("Creating appointments...");
  const appointments = [];
  const now = new Date();

  for (let i = 0; i < 80; i++) {
    const doctorId = doctorModels[i % doctorModels.length]._id;
    const patientId = patientModels[i % patientModels.length]._id;
    const daysOffset = Math.floor(Math.random() * 30) - 10; // -10 to +20 days from now
    const appointmentDate = new Date(now);
    appointmentDate.setDate(appointmentDate.getDate() + daysOffset);

    const hour = 9 + Math.floor(Math.random() * 8); // 9 AM to 5 PM
    const minute = Math.random() > 0.5 ? 0 : 30;
    appointmentDate.setHours(hour, minute, 0, 0);

    const endTime = new Date(appointmentDate);
    endTime.setMinutes(endTime.getMinutes() + 30); // 30 min appointments

    const statuses: Array<"pending" | "confirmed" | "cancelled" | "completed"> = [
      "pending",
      "confirmed",
      "cancelled",
      "completed",
    ];
    const status = statuses[i % statuses.length];

    appointments.push({
      patientId,
      doctorId,
      start: appointmentDate,
      end: endTime,
      reason: reasons[i % reasons.length],
      status,
      priorityScore: Math.floor(Math.random() * 10) + 1,
      source: "web",
    });
  }

  await Appointment.insertMany(appointments);

  console.log(`✅ Seeded ${doctorModels.length} doctors`);
  console.log(`✅ Seeded ${patientModels.length} patients`);
  console.log(`✅ Seeded ${appointments.length} appointments`);
  console.log("✅ Database seeding complete!");
  process.exit(0);
}

run().catch((e) => {
  console.error("Seeding error:", e);
  process.exit(1);
});
