const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const useSsl = String(process.env.DB_SSL || '').trim().toLowerCase() === 'true';

async function initDb() {
  const dbName = (process.env.DB_NAME || 'db_restoran_qr').trim();
  if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
    throw new Error(`Nama database DB_NAME tidak valid: "${dbName}"`);
  }

  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../../database/seed.sql');

  const schemaSql = fs
    .readFileSync(schemaPath, 'utf8')
    .replace(/CREATE DATABASE IF NOT EXISTS\s+db_restoran_qr/gi, `CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
    .replace(/USE\s+db_restoran_qr;/gi, `USE \`${dbName}\`;`);

  const seedSql = fs
    .readFileSync(seedPath, 'utf8')
    .replace(/USE\s+db_restoran_qr;/gi, `USE \`${dbName}\`;`);

  const connectionConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  };

  if (useSsl) {
    connectionConfig.ssl = {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true
    };
  }

  const connection = await mysql.createConnection(connectionConfig);

  try {
    console.log(`Menjalankan schema.sql pada database "${dbName}" (SSL: ${useSsl ? 'aktif' : 'nonaktif'})...`);
    await connection.query(schemaSql);
    console.log(`Berhasil membuat database ${dbName} beserta 10 tabel.`);

    console.log('Menjalankan seed.sql...');
    await connection.query(seedSql);
    console.log('Berhasil mengisi data awal (5 staf, 8 meja, 3 kategori, 4 menu).');

    const [tables] = await connection.query(`SHOW TABLES FROM \`${dbName}\``);
    console.log(`Total tabel terverifikasi: ${tables.length}`);
  } finally {
    await connection.end();
  }
}

initDb().catch((err) => {
  console.error('Gagal menginisialisasi basis data:', err.message);
  process.exit(1);
});
