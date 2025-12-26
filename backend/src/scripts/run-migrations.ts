/**
 * Script to run SQL migrations
 * Run with: npx ts-node src/scripts/run-migrations.ts
 */

import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });

async function runMigrations() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('❌ DATABASE_URL not found in environment variables');
    process.exit(1);
  }

  const client = new Client({
    connectionString: databaseUrl,
  });

  try {
    console.log('Connecting to database...');
    await client.connect();
    console.log('✅ Connected to database');

    // First, check if base schema exists, if not run it
    const schemaPath = path.join(__dirname, '../../../database/schema.sql');
    
    if (fs.existsSync(schemaPath)) {
      console.log('\n📄 Running base schema...');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      
      try {
        await client.query(schemaSql);
        console.log('✅ Base schema completed successfully');
      } catch (error: any) {
        // If tables already exist, that's okay
        if (error.message.includes('already exists') || error.message.includes('duplicate')) {
          console.log('⚠️  Base schema already exists (skipping)');
        } else {
          console.log('⚠️  Base schema may already exist or had errors (continuing):');
          console.log(`   ${error.message.split('\n')[0]}`);
        }
      }
    }

    // Migration files to run in order
    const migrations = [
      'add-tenant-themes.sql',
      'add-order-payments.sql',
    ];

    for (const migrationFile of migrations) {
      const migrationPath = path.join(__dirname, '../../../database/migrations', migrationFile);
      
      if (!fs.existsSync(migrationPath)) {
        console.log(`⚠️  Migration file not found: ${migrationFile}`);
        continue;
      }

      console.log(`\n📄 Running migration: ${migrationFile}...`);
      const sql = fs.readFileSync(migrationPath, 'utf8');
      
      try {
        await client.query(sql);
        console.log(`✅ Migration ${migrationFile} completed successfully`);
      } catch (error: any) {
        // Check if error is because table/column already exists (which is okay)
        if (error.message.includes('already exists') || error.message.includes('duplicate')) {
          console.log(`⚠️  Migration ${migrationFile} skipped (already applied): ${error.message.split('\n')[0]}`);
        } else {
          console.error(`❌ Error running migration ${migrationFile}:`);
          console.error(error.message);
          // Continue with other migrations
        }
      }
    }

    console.log('\n✅ All migrations completed!');
    
    // Show current tables
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log(`\n📊 Current tables in database (${tablesResult.rows.length}):`);
    tablesResult.rows.forEach((row: any) => {
      console.log(`  - ${row.table_name}`);
    });

  } catch (error: any) {
    console.error('❌ Migration failed:');
    console.error(error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigrations();

