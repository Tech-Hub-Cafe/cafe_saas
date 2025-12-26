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
const typeorm_1 = require("typeorm");
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
dotenv.config({ path: path.join(__dirname, '../../.env') });
async function testConnection() {
    let config = {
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
    }
    else {
        console.log('Using individual DB_* variables...');
        config.type = 'postgres';
        config.host = process.env.DB_HOST || 'localhost';
        config.port = parseInt(process.env.DB_PORT, 10) || 5432;
        config.username = process.env.DB_USERNAME || 'postgres';
        config.password = process.env.DB_PASSWORD;
        config.database = process.env.DB_DATABASE || 'cafe_saas';
    }
    const dataSource = new typeorm_1.DataSource(config);
    try {
        console.log('Attempting to connect to database...');
        await dataSource.initialize();
        console.log('✅ Database connection successful!');
        const result = await dataSource.query('SELECT version()');
        console.log('PostgreSQL version:', result[0].version);
        const tables = await dataSource.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
        console.log(`\nFound ${tables.length} tables in database:`);
        tables.forEach((table) => {
            console.log(`  - ${table.table_name}`);
        });
        await dataSource.destroy();
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Database connection failed!');
        console.error('Error:', error.message);
        if (error.code) {
            console.error('Error code:', error.code);
        }
        process.exit(1);
    }
}
testConnection();
//# sourceMappingURL=test-db-connection.js.map