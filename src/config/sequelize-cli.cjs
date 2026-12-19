const env = require('./env');

const base = {
  username: env.db.user,
  password: env.db.pass,
  database: env.db.name,
  host: env.db.host,
  port: env.db.port,
  dialect: 'mysql',
  dialectOptions: {
    charset: 'utf8mb4',
  },
};

module.exports = {
  development: base,
  test: base,
  production: {
    ...base,
    logging: false,
  },
};
