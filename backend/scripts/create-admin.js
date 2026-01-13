const { User } = require('../models');
const sequelize = require('../config/database');
require('dotenv').config();

async function createAdmin() {
  try {
    await sequelize.authenticate();
    console.log('Подключение к базе данных установлено.');

    const username = process.env.ADMIN_USERNAME || 'admin';
    const email = process.env.ADMIN_EMAIL || 'admin@example.com';
    const password = process.env.ADMIN_PASSWORD || 'admin123';

    const [user, created] = await User.findOrCreate({
      where: { email },
      defaults: {
        username,
        email,
        password,
        role: 'admin'
      }
    });

    if (created) {
      console.log(`Администратор создан: ${username} (${email})`);
    } else {
      console.log(`Администратор уже существует: ${username} (${email})`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Ошибка:', error);
    process.exit(1);
  }
}

createAdmin();
