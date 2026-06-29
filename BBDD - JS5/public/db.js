// backend/db.js
const mysql = require('mysql2');

const connection = mysql.createConnection({
  host     : 'localhost',
  user     : 'root',       // ← tu usuario de MySQL
  password : '',           // ← tu contraseña (vacía si usás XAMPP por defecto)
  database : 'alumnosDB'
});

connection.connect((err) => {
  if (err) {
    console.error('❌ Error conectando a MySQL:', err.message);
    process.exit(1);
  }
  console.log('✅ Conectado a MySQL - alumnosDB');
});

module.exports = connection;