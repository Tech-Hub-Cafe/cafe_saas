/**
 * Script to test database connection
 * Run with: npx ts-node src/scripts/test-db-connection.ts
 */

import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

async function testConnection() {
  let config: any = {
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  };

  if (process.env.DATABASE_URL) {
    console.log('Using DATABASE_URL...');
    config.url = process.env.DATABASE_URL;
    config.type = 'postgres';
    config.extra = {
      ssl: process.env.DATABASE_URL.includes('sslmode=require') ? {
        rejectUnauthorized: false,
      } : false,
    };
  } else {
    console.log('Using individual DB_* variables...');
    config.type = 'postgres';
    config.host = process.env.DB_HOST || 'localhost';
    config.port = parseInt(process.env.DB_PORT, 10) || 5432;
    config.username = process.env.DB_USERNAME || 'postgres';
    config.password = process.env.DB_PASSWORD;
    config.database = process.env.DB_DATABASE || 'cafe_saas';
  }

  const dataSource = new DataSource(config);

  try {
    console.log('Attempting to connect to database...');
    await dataSource.initialize();
    console.log('✅ Database connection successful!');
    
    // Test query
    const result = await dataSource.query('SELECT version()');
    console.log('PostgreSQL version:', result[0].version);
    
    // Check if tables exist
    const tables = await dataSource.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log(`\nFound ${tables.length} tables in database:`);
    tables.forEach((table: any) => {
      console.log(`  - ${table.table_name}`);
    });
    
    await dataSource.destroy();
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Database connection failed!');
    console.error('Error:', error.message);
    if (error.code) {
      console.error('Error code:', error.code);
    }
    process.exit(1);
  }
}

testConnection();

