import {neon} from '@neondatabase/serverless';
import {readFileSync} from 'node:fs';
const sql=neon(process.env.DATABASE_URL),rows=JSON.parse(readFileSync(new URL('../data/catalog-import.json',import.meta.url),'utf8'));
const users=await sql`INSERT INTO market_users(id,email) VALUES('gd-catalog-owner','contact@greendrift.in') ON CONFLICT(email) DO UPDATE SET email=excluded.email RETURNING id`;
let sellers=await sql`SELECT id FROM market_sellers WHERE user_id=${users[0].id}`;
if(!sellers.length)sellers=await sql`INSERT INTO market_sellers(id,user_id,business,name,phone,city,description,status) VALUES('gd-catalog-seller',${users[0].id},'Green Drift','Green Drift','8109105582','Mumbai','Green Drift curated EV parts catalog. Pricing and availability require confirmation.','approved') RETURNING id`;
for(const p of rows){await sql`INSERT INTO market_products(id,seller_id,title,category,description,price_paise,stock,brand,compatibility,image_url,status,catalog_only,price_checked_at) VALUES(${p.id},${sellers[0].id},${p.title},${p.category},${p.description},${p.price_paise},0,${p.brand},${p.compatibility},${p.image_url},'approved',true,${p.price_checked_at}) ON CONFLICT(id) DO UPDATE SET title=excluded.title,category=excluded.category,description=excluded.description,price_paise=excluded.price_paise,image_url=excluded.image_url,catalog_only=true,price_checked_at=excluded.price_checked_at`}
console.log('Imported',rows.length,'enquiry-only catalog entries. No sellable stock created.');
