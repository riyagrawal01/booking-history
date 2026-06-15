

-- ============================================================
-- Booking History Viewer - PostgreSQL Schema
-- Run this file first to set up all tables
-- ============================================================

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS cold_storages CASCADE;
DROP TABLE IF EXISTS farmers CASCADE;

-- ============================================================
-- FARMERS TABLE
-- ============================================================
CREATE TABLE farmers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- COLD STORAGES TABLE
-- ============================================================
CREATE TABLE cold_storages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(200),
  total_slots INTEGER NOT NULL DEFAULT 50,
  price_per_slot NUMERIC(10, 2) NOT NULL DEFAULT 500.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- BOOKINGS TABLE (links farmers ↔ cold_storages)
-- ============================================================
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  booking_id VARCHAR(20) UNIQUE NOT NULL,          -- Human-readable ID e.g. BK-20240001
  farmer_id INTEGER NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  cold_storage_id INTEGER NOT NULL REFERENCES cold_storages(id) ON DELETE CASCADE,
  slot_number INTEGER NOT NULL,
  booking_date DATE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active'     -- 'active' | 'completed' | 'cancelled'
    CHECK (status IN ('active', 'completed', 'cancelled')),
  total_amount NUMERIC(10, 2),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster farmer lookups
CREATE INDEX idx_bookings_farmer_id ON bookings(farmer_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_created_at ON bookings(created_at DESC);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_bookings_updated_at
BEFORE UPDATE ON bookings
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
