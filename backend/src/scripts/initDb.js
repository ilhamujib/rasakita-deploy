const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

async function initDb() {
  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../../database/seed.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  try {
    console.log('Menjalankan schema.sql...');
    await connection.query(schemaSql);
    console.log('Berhasil membuat database db_restoran_qr beserta 10 tabel.');

    console.log('Menjalankan seed.sql...');
    await connection.query(seedSql);
    console.log('Berhasil mengisi data awal (5 staf, 8 meja, 3 kategori, 4 menu).');

    const [tables] = await connection.query('SHOW TABLES FROM db_restoran_qr');
    console.log(`Total tabel terverifikasi: ${tables.length}`);
  } finally {
    await connection.end();
  }
}

initDb().catch((err) => {
  console.error('Gagal menginisialisasi basis data:', err.message);
  process.exit(1);
});
