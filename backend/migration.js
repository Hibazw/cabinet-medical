const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

const createTables = async () => {

  // Table utilisateurs
  db.query(`
    CREATE TABLE IF NOT EXISTS utilisateurs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nom VARCHAR(100) NOT NULL,
      prenom VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      mot_de_passe VARCHAR(255) NOT NULL,
      role ENUM('admin', 'medecin', 'secretaire') NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error(' utilisateurs:', err.message);
    else console.log('Table utilisateurs créée !');
  });

  // Table patients
  db.query(`
    CREATE TABLE IF NOT EXISTS patients (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nom VARCHAR(100) NOT NULL,
      prenom VARCHAR(100) NOT NULL,
      date_naissance DATE,
      telephone VARCHAR(20),
      email VARCHAR(150),
      adresse TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error(' patients:', err.message);
    else console.log(' Table patients créée !');
  });

  // Table rendez_vous
  db.query(`
    CREATE TABLE IF NOT EXISTS rendez_vous (
      id INT AUTO_INCREMENT PRIMARY KEY,
      patient_id INT,
      nom_patient VARCHAR(100),
      telephone VARCHAR(20),
      email VARCHAR(150),
      date_rdv DATETIME NOT NULL,
      statut ENUM('en_attente', 'confirme', 'annule') DEFAULT 'en_attente',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
  `, (err) => {
    if (err) console.error(' rendez_vous:', err.message);
    else console.log(' Table rendez_vous créée !');
  });

  // Table consultations
  db.query(`
    CREATE TABLE IF NOT EXISTS consultations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      patient_id INT NOT NULL,
      medecin_id INT NOT NULL,
      date_consultation DATETIME DEFAULT CURRENT_TIMESTAMP,
      symptomes TEXT,
      observations TEXT,
      diagnostic TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (medecin_id) REFERENCES utilisateurs(id)
    )
  `, (err) => {
    if (err) console.error(' consultations:', err.message);
    else console.log(' Table consultations créée !');
  });

  // Table ordonnances
  db.query(`
    CREATE TABLE IF NOT EXISTS ordonnances (
      id INT AUTO_INCREMENT PRIMARY KEY,
      consultation_id INT NOT NULL,
      patient_id INT NOT NULL,
      medecin_id INT NOT NULL,
      medicaments TEXT NOT NULL,
      dosage TEXT,
      duree TEXT,
      recommandations TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (consultation_id) REFERENCES consultations(id),
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (medecin_id) REFERENCES utilisateurs(id)
    )
  `, (err) => {
    if (err) console.error('ordonnances:', err.message);
    else console.log('Table ordonnances créée !');

    // Fermer la connexion après tout
    setTimeout(() => {
      db.end();
      console.log(' Migration terminée !');
    }, 1000);
  });

};

db.connect((err) => {
  if (err) {
    console.error(' Connexion échouée:', err.message);
    return;
  }
  console.log('Connecté à MySQL !');
  createTables();
});