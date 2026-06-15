// seed.js - Run with: node seed.js
// Populates the database with sample farmers, cold storages, and bookings

require('dotenv').config();
const pool = require('./models/db');

async function seed() {
  const client = await pool.connect();
  try {
    console.log('🌱 Seeding database...');
    await client.query('BEGIN');

    // ── Farmers ──────────────────────────────────────────────
    await client.query(`
      INSERT INTO farmers (id, name, email, phone) VALUES
        (1, 'Raghav Sharma',  'raghav@farm.com',  '9876543210'),
        (2, 'Priya Patel',    'priya@farm.com',   '9812345678'),
        (3, 'Amit Verma',     'amit@farm.com',    '9898765432')
      ON CONFLICT (id) DO NOTHING;
    `);

    // ── Cold Storages ─────────────────────────────────────────
    await client.query(`
      INSERT INTO cold_storages (id, name, location, total_slots, price_per_slot) VALUES
        (1, 'FrostGuard Storage',   'Sector 12, Agra',        100, 800.00),
        (2, 'CoolFarm Warehouse',   'NH-58, Moradabad',        80, 650.00),
        (3, 'Arctic Cold Store',    'Industrial Area, Meerut', 60, 750.00),
        (4, 'SubZero Agri Hub',     'Bypass Road, Bareilly',  120, 700.00)
      ON CONFLICT (id) DO NOTHING;
    `);

    // ── Bookings for Raghav (farmer_id = 1) ──────────────────
    await client.query(`
      INSERT INTO bookings
        (booking_id, farmer_id, cold_storage_id, slot_number, booking_date, start_date, end_date, status, total_amount, notes)
      VALUES
        ('BK-2024001', 1, 1, 12, '2024-01-05', '2024-01-10', '2024-03-10', 'completed', 48000.00, 'Wheat storage'),
        ('BK-2024002', 1, 2, 7,  '2024-02-14', '2024-02-20', '2024-05-20', 'completed', 58500.00, 'Potato batch A'),
        ('BK-2024003', 1, 3, 25, '2024-04-01', '2024-04-05', '2024-06-05', 'completed', 45000.00, NULL),
        ('BK-2024004', 1, 1, 33, '2024-06-15', '2024-06-20', '2024-08-20', 'completed', 48000.00, 'Onion storage'),
        ('BK-2024005', 1, 4, 5,  '2024-08-22', '2024-09-01', '2024-11-01', 'active',    42000.00, 'Mixed vegetables'),
        ('BK-2024006', 1, 2, 18, '2024-10-10', '2024-10-15', '2025-01-15', 'active',    58500.00, 'Wheat batch 2'),
        ('BK-2024007', 1, 3, 9,  '2024-11-01', '2024-11-05', '2025-02-05', 'active',    45000.00, NULL),
        ('BK-2024008', 1, 4, 44, '2024-12-01', '2024-12-10', '2025-03-10', 'cancelled', 42000.00, 'Cancelled due to dispute')
      ON CONFLICT (booking_id) DO NOTHING;
    `);

    // ── Bookings for Priya (farmer_id = 2) ───────────────────
    await client.query(`
      INSERT INTO bookings
        (booking_id, farmer_id, cold_storage_id, slot_number, booking_date, start_date, end_date, status, total_amount)
      VALUES
        ('BK-2024009', 2, 1, 20, '2024-03-10', '2024-03-15', '2024-05-15', 'completed', 48000.00),
        ('BK-2024010', 2, 2, 35, '2024-07-20', '2024-07-25', '2024-09-25', 'active',    58500.00)
      ON CONFLICT (booking_id) DO NOTHING;
    `);

    // Reset sequences
    await client.query(`SELECT setval('farmers_id_seq', (SELECT MAX(id) FROM farmers));`);
    await client.query(`SELECT setval('cold_storages_id_seq', (SELECT MAX(id) FROM cold_storages));`);

    await client.query('COMMIT');
    console.log('✅ Seeding complete!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
