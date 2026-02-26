/*
  # Delivery Proof System Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `password_hash` (text)
      - `role` (text, either 'admin' or 'driver')
      - `name` (text)
      - `created_at` (timestamp)
    
    - `deliveries`
      - `id` (uuid, primary key)
      - `driver_id` (uuid, foreign key to users)
      - `photo_url` (text)
      - `latitude` (numeric)
      - `longitude` (numeric)
      - `otp` (text)
      - `otp_verified` (boolean, default false)
      - `resolved` (boolean, default false)
      - `created_at` (timestamp)
      - `resolved_at` (timestamp, nullable)

  2. Security
    - Enable RLS on both tables
    - Users can read their own data
    - Drivers can insert their own deliveries and read their deliveries
    - Admins can read all deliveries and update resolution status
*/

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'driver')),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL REFERENCES users(id),
  photo_url text NOT NULL,
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  otp text NOT NULL,
  otp_verified boolean DEFAULT false,
  resolved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own data"
  ON users FOR SELECT
  TO authenticated
  USING (id = (current_setting('app.user_id', true))::uuid);

CREATE POLICY "Drivers can insert own deliveries"
  ON deliveries FOR INSERT
  TO authenticated
  WITH CHECK (driver_id = (current_setting('app.user_id', true))::uuid);

CREATE POLICY "Drivers can read own deliveries"
  ON deliveries FOR SELECT
  TO authenticated
  USING (driver_id = (current_setting('app.user_id', true))::uuid);

CREATE POLICY "Admins can read all deliveries"
  ON deliveries FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (current_setting('app.user_id', true))::uuid
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Admins can update delivery status"
  ON deliveries FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (current_setting('app.user_id', true))::uuid
      AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (current_setting('app.user_id', true))::uuid
      AND users.role = 'admin'
    )
  );
