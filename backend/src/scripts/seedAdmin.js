import { env } from '../config/env.js';
import { connectDatabase } from '../config/db.js';
import { ROLES } from '../constants/roles.js';
import { User } from '../modules/users/user.model.js';

const seedAdmin = async () => {
  try {
    await connectDatabase();

    const existingAdmin = await User.findOne({ email: env.adminEmail.toLowerCase() });

    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    await User.create({
      name: env.adminName,
      email: env.adminEmail.toLowerCase(),
      password: env.adminPassword,
      role: ROLES.ADMIN
    });

    console.log('Admin user created successfully');
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin user', error);
    process.exit(1);
  }
};

seedAdmin();
