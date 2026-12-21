import { Sequelize } from 'sequelize';
import { env } from './env';

if (!env.dbUrl) {
  throw new Error('Falta configurar la variable de entorno DB_URL.');
}

const dialectOptions = env.dbSsl
  ? {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    }
  : undefined;

export const sequelize = new Sequelize(env.dbUrl, {
  dialect: 'postgres',
  logging: false,
  dialectOptions,
});
