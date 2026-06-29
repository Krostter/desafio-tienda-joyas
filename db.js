const { Pool } = require('pg');
require('dotenv').config();


const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: 'joyas',
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
  allowExitOnIdle: true
});


// Esta es la línea clave
module.exports = pool;