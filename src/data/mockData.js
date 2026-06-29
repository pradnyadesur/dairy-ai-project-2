export const animals = [
  { id: "A001", name: "Lakshmi", breed: "Gir", type: "Cow", age: 4.5, weight: 420, bcs: "Healthy", status: "Active", milkToday: 18.5, farmerId: "F001", tagNo: "GJ-001", pregnant: false, lastVaccine: "2024-12-10", nextVaccine: "2025-06-10", diseases: [], healthScore: 95 },
  { id: "A002", name: "Kamdhenu", breed: "Sahiwal", type: "Cow", age: 5.2, weight: 390, bcs: "Normal", status: "Active", milkToday: 14.2, farmerId: "F001", tagNo: "PB-002", pregnant: true, lastVaccine: "2025-01-15", nextVaccine: "2025-07-15", diseases: [], healthScore: 88 },
  { id: "A003", name: "Ganga", breed: "Murrah", type: "Buffalo", age: 6.0, weight: 520, bcs: "Healthy", status: "Active", milkToday: 24.0, farmerId: "F002", tagNo: "HR-003", pregnant: false, lastVaccine: "2025-02-01", nextVaccine: "2025-08-01", diseases: [], healthScore: 92 },
  { id: "A004", name: "Nandini", breed: "Jaffarabadi", type: "Buffalo", age: 4.8, weight: 580, bcs: "Overweight", status: "Active", milkToday: 20.5, farmerId: "F002", tagNo: "GJ-004", pregnant: false, lastVaccine: "2024-11-20", nextVaccine: "2025-05-20", diseases: ["Mastitis"], healthScore: 72 },
  { id: "A005", name: "Savitri", breed: "Red Sindhi", type: "Cow", age: 3.5, weight: 310, bcs: "Normal", status: "Active", milkToday: 12.0, farmerId: "F003", tagNo: "RJ-005", pregnant: false, lastVaccine: "2025-03-10", nextVaccine: "2025-09-10", diseases: [], healthScore: 90 },
  { id: "A006", name: "Durga", breed: "Mehsana", type: "Buffalo", age: 7.2, weight: 490, bcs: "Thin", status: "Sick", milkToday: 8.0, farmerId: "F003", tagNo: "GJ-006", pregnant: false, lastVaccine: "2024-10-05", nextVaccine: "2025-04-05", diseases: ["Foot and Mouth"], healthScore: 45 },
  { id: "A007", name: "Rukmini", breed: "Tharparkar", type: "Cow", age: 5.8, weight: 360, bcs: "Normal", status: "Active", milkToday: 10.5, farmerId: "F004", tagNo: "RJ-007", pregnant: true, lastVaccine: "2025-01-28", nextVaccine: "2025-07-28", diseases: [], healthScore: 85 },
  { id: "A008", name: "Surabhi", breed: "Surti", type: "Buffalo", age: 4.2, weight: 430, bcs: "Healthy", status: "Active", milkToday: 16.5, farmerId: "F004", tagNo: "GJ-008", pregnant: false, lastVaccine: "2025-04-15", nextVaccine: "2025-10-15", diseases: [], healthScore: 93 },
  { id: "A009", name: "Bhavani", breed: "Hariana", type: "Cow", age: 6.5, weight: 380, bcs: "Normal", status: "Active", milkToday: 11.0, farmerId: "F005", tagNo: "HR-009", pregnant: false, lastVaccine: "2025-02-20", nextVaccine: "2025-08-20", diseases: [], healthScore: 82 },
  { id: "A010", name: "Kalyani", breed: "Murrah", type: "Buffalo", age: 5.5, weight: 510, bcs: "Healthy", status: "Active", milkToday: 22.0, farmerId: "F005", tagNo: "HR-010", pregnant: false, lastVaccine: "2025-03-25", nextVaccine: "2025-09-25", diseases: [], healthScore: 96 },
];

export const farmers = [
  { id: "F001", name: "Ramesh Patel", village: "Anand", district: "Anand", state: "Gujarat", phone: "+91 98765 43210", animals: ["A001", "A002"], milkToday: 32.7, totalAnimals: 2, joined: "2023-04-15" },
  { id: "F002", name: "Suresh Kumar", village: "Hisar", district: "Hisar", state: "Haryana", phone: "+91 87654 32109", animals: ["A003", "A004"], milkToday: 44.5, totalAnimals: 2, joined: "2022-09-01" },
  { id: "F003", name: "Manjunath Reddy", village: "Gulbarga", district: "Kalaburagi", state: "Karnataka", phone: "+91 76543 21098", animals: ["A005", "A006"], milkToday: 20.0, totalAnimals: 2, joined: "2024-01-20" },
  { id: "F004", name: "Babulal Meena", village: "Barmer", district: "Barmer", state: "Rajasthan", phone: "+91 65432 10987", animals: ["A007", "A008"], milkToday: 27.0, totalAnimals: 2, joined: "2023-11-10" },
  { id: "F005", name: "Harpal Singh", village: "Karnal", district: "Karnal", state: "Haryana", phone: "+91 54321 09876", animals: ["A009", "A010"], milkToday: 33.0, totalAnimals: 2, joined: "2022-06-05" },
];

export const milkRecords = [
  { date: "2025-06-01", morning: 85.5, evening: 71.2, total: 156.7, fat: 6.2, snf: 8.8, rate: 52, amount: 8148 },
  { date: "2025-06-02", morning: 88.0, evening: 74.5, total: 162.5, fat: 6.4, snf: 8.9, rate: 52, amount: 8450 },
  { date: "2025-06-03", morning: 86.2, evening: 72.8, total: 159.0, fat: 6.1, snf: 8.7, rate: 52, amount: 8268 },
  { date: "2025-06-04", morning: 90.1, evening: 76.3, total: 166.4, fat: 6.5, snf: 9.0, rate: 54, amount: 8986 },
  { date: "2025-06-05", morning: 87.5, evening: 73.0, total: 160.5, fat: 6.3, snf: 8.8, rate: 54, amount: 8667 },
  { date: "2025-06-06", morning: 91.0, evening: 77.0, total: 168.0, fat: 6.6, snf: 9.1, rate: 54, amount: 9072 },
  { date: "2025-06-07", morning: 89.5, evening: 75.5, total: 165.0, fat: 6.4, snf: 8.9, rate: 54, amount: 8910 },
  { date: "2025-06-08", morning: 92.0, evening: 78.5, total: 170.5, fat: 6.7, snf: 9.2, rate: 56, amount: 9548 },
  { date: "2025-06-09", morning: 88.8, evening: 74.2, total: 163.0, fat: 6.5, snf: 8.8, rate: 56, amount: 9128 },
  { date: "2025-06-10", morning: 93.5, evening: 79.0, total: 172.5, fat: 6.8, snf: 9.3, rate: 56, amount: 9660 },
];

export const vaccinations = [
  { id: "V001", animalId: "A001", animal: "Lakshmi", breed: "Gir", vaccine: "FMD Vaccine", date: "2024-12-10", nextDue: "2025-06-10", vet: "Dr. Ramesh Shah", status: "Due Soon" },
  { id: "V002", animalId: "A002", animal: "Kamdhenu", breed: "Sahiwal", vaccine: "Brucellosis", date: "2025-01-15", nextDue: "2025-07-15", vet: "Dr. Priya Nair", status: "Upcoming" },
  { id: "V003", animalId: "A003", animal: "Ganga", breed: "Murrah", vaccine: "HS Vaccine", date: "2025-02-01", nextDue: "2025-08-01", vet: "Dr. Ramesh Shah", status: "Upcoming" },
  { id: "V004", animalId: "A006", animal: "Durga", breed: "Mehsana", vaccine: "FMD Vaccine", date: "2024-10-05", nextDue: "2025-04-05", vet: "Dr. Anand Kumar", status: "Overdue" },
  { id: "V005", animalId: "A007", animal: "Rukmini", breed: "Tharparkar", vaccine: "BQ Vaccine", date: "2025-01-28", nextDue: "2025-07-28", vet: "Dr. Priya Nair", status: "Upcoming" },
];
