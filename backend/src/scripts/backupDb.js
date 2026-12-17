const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const host = process.env.DB_HOST || '127.0.0.1';
const port = String(process.env.DB_PORT || '3306');
const user = process.env.DB_USER || 'root';
const password = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_NAME || 'db_restoran_qr';

const backendRoot = path.resolve(__dirname, '../..');
const backupDir = process.env.BACKUP_DIR
  ? path.resolve(backendRoot, process.env.BACKUP_DIR)
  : path.resolve(__dirname, '../../backups');

function formatTimestamp(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mi = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${yyyy}${mm}${dd}_${hh}${mi}${ss}`;
}

function logBackupError(errorMessage) {
  try {
    fs.mkdirSync(backupDir, { recursive: true });
    const logPath = path.join(backupDir, 'backup_error.log');
    const entry = `[${new Date().toISOString()}] Pencadangan basis data ${dbName} gagal: ${errorMessage}\n`;
    fs.appendFileSync(logPath, entry, 'utf8');
  } catch (logErr) {
    console.error('Gagal menulis backup_error.log:', logErr.message);
  }
}

function runBackup() {
  try {
    fs.mkdirSync(backupDir, { recursive: true });
  } catch (err) {
    console.error('PERINGATAN: Gagal membuat direktori pencadangan:', err.message);
    process.exit(1);
  }

  const args = [
    '-h',
    host,
    '-P',
    port,
    '-u',
    user,
    '--single-transaction',
    '--routines',
    dbName
  ];

  const env = {
    ...process.env,
    MYSQL_PWD: password
  };

  execFile(
    'mysqldump',
    args,
    { env, maxBuffer: 50 * 1024 * 1024 },
    (err, stdout, stderr) => {
      if (err) {
        const detail = (stderr && stderr.trim()) || err.message;
        logBackupError(detail);
        console.error(
          `PERINGATAN: Pencadangan basis data (${dbName}) gagal. Detail telah dicatat di ${path.join(
            backupDir,
            'backup_error.log'
          )}.`
        );
        console.error(detail);
        process.exit(1);
      }

      try {
        const latestFile = path.join(backupDir, 'backup_transaksi.bak');
        const archiveFile = path.join(backupDir, `backup_transaksi_${formatTimestamp()}.bak`);

        fs.writeFileSync(latestFile, stdout, 'utf8');
        fs.copyFileSync(latestFile, archiveFile);

        console.log(`Pencadangan basis data ${dbName} berhasil:`);
        console.log(`- Berkas utama : ${latestFile}`);
        console.log(`- Arsip        : ${archiveFile}`);
      } catch (writeErr) {
        logBackupError(writeErr.message);
        console.error('PERINGATAN: Gagal menyimpan file hasil pencadangan:', writeErr.message);
        process.exit(1);
      }
    }
  );
}

runBackup();
