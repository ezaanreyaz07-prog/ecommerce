const User = require('../schemas/user.schema');

const usersData = [
  ['Arjun Sharma', 'arjun.sharma'],
  ['Priya Patel', 'priya.patel'],
  ['Rohan Verma', 'rohan.verma'],
  ['Sneha Iyer', 'sneha.iyer'],
  ['Vikram Singh', 'vikram.singh'],
  ['Ananya Gupta', 'ananya.gupta'],
  ['Karan Malhotra', 'karan.malhotra'],
  ['Neha Reddy', 'neha.reddy'],
  ['Amit Joshi', 'amit.joshi'],
  ['Kavya Nair', 'kavya.nair']
];

const cities = [
  ['Mumbai', 'Maharashtra', '400001'],
  ['Delhi', 'Delhi', '110001'],
  ['Bangalore', 'Karnataka', '560001'],
  ['Hyderabad', 'Telangana', '500001'],
  ['Ahmedabad', 'Gujarat', '380001'],
  ['Pune', 'Maharashtra', '411001'],
  ['Chennai', 'Tamil Nadu', '600001'],
  ['Kolkata', 'West Bengal', '700001'],
  ['Jaipur', 'Rajasthan', '302001'],
  ['Lucknow', 'Uttar Pradesh', '226001']
];

async function seedUsers() {
  const docs = usersData.map(([name, emailPrefix], idx) => {
    const [city, state, pincode] = cities[idx];
    return {
      name,
      email: `${emailPrefix}@example.com`,
      password: 'Test@1234',
      role: 'user',
      phone: `9${String(100000000 + idx).padStart(9, '0')}`,
      address: {
        street: `${idx + 11}, MG Road`,
        city,
        state,
        pincode,
        country: 'India'
      },
      isActive: true,
      isVerified: true,
      lastLogin: new Date(Date.now() - idx * 86400000)
    };
  });

  docs.push({
    name: 'Admin User',
    email: 'admin@store.com',
    password: 'Test@1234',
    role: 'admin',
    isActive: true,
    isVerified: true,
    phone: '9876543210'
  });

  const inserted = await User.insertMany(docs, { ordered: false });
  return inserted;
}

module.exports = seedUsers;
