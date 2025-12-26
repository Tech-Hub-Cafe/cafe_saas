"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const dotenv = __importStar(require("dotenv"));
dotenv.config({ path: path.join(__dirname, '../../.env') });
async function runMigrations() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        console.error('❌ DATABASE_URL not found in environment variables');
        process.exit(1);
    }
    const client = new pg_1.Client({
        connectionString: databaseUrl,
    });
    try {
        console.log('Connecting to database...');
        await client.connect();
        console.log('✅ Connected to database');
        const schemaPath = path.join(__dirname, '../../../database/schema.sql');
        if (fs.existsSync(schemaPath)) {
            console.log('\n📄 Running base schema...');
            const schemaSql = fs.readFileSync(schemaPath, 'utf8');
            try {
                await client.query(schemaSql);
                console.log('✅ Base schema completed successfully');
            }
            catch (error) {
                if (error.message.includes('already exists') || error.message.includes('duplicate')) {
                    console.log('⚠️  Base schema already exists (skipping)');
                }
                else {
                    console.log('⚠️  Base schema may already exist or had errors (continuing):');
                    console.log(`   ${error.message.split('\n')[0]}`);
                }
            }
        }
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
            }
            catch (error) {
                if (error.message.includes('already exists') || error.message.includes('duplicate')) {
                    console.log(`⚠️  Migration ${migrationFile} skipped (already applied): ${error.message.split('\n')[0]}`);
                }
                else {
                    console.error(`❌ Error running migration ${migrationFile}:`);
                    console.error(error.message);
                }
            }
        }
        console.log('\n✅ All migrations completed!');
        const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
        console.log(`\n📊 Current tables in database (${tablesResult.rows.length}):`);
        tablesResult.rows.forEach((row) => {
            console.log(`  - ${row.table_name}`);
        });
    }
    catch (error) {
        console.error('❌ Migration failed:');
        console.error(error.message);
        process.exit(1);
    }
    finally {
        await client.end();
    }
}
runMigrations();
//# sourceMappingURL=run-migrations.js.map