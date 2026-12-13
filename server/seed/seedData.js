import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Medicine from '../models/Medicine.js';
import MilkProduct from '../models/MilkProduct.js';
import Product from '../models/Product.js';

dotenv.config();

const MEDICINES = [
  {
    name: 'Mastitis Treatment – Intramammary Suspension',
    brand: 'Mastilep',
    company: 'VetCare Pharma',
    manufacturingDate: '01/06/2026',
    expiryDate: '31/05/2028',
    price: 180,
    image: '/images/medicines/mastilep-mastitis-treatment.jpg',
    availableQuantity: 25,
  },
  {
    name: 'Albendazole Veterinary Suspension',
    brand: 'Albomar',
    company: 'VetGrow Pharmaceuticals',
    manufacturingDate: '01/05/2026',
    expiryDate: '30/04/2028',
    price: 120,
    image: '/images/medicines/albomar-albendazole-suspension.png',
    availableQuantity: 25,
  },
  {
    name: 'Calcium Borogluconate Injection',
    brand: 'Calborol',
    company: 'FarmCare Veterinary',
    manufacturingDate: '01/04/2026',
    expiryDate: '31/03/2028',
    price: 160,
    image: '/images/medicines/calborol-calcium-borogluconate.png',
    availableQuantity: 25,
  },
  {
    name: 'Ivermectin Veterinary Injection',
    brand: 'Ivermec',
    company: 'Animal Health Solutions',
    manufacturingDate: '01/03/2026',
    expiryDate: '28/02/2028',
    price: 140,
    image: '/images/medicines/ivermec-ivermectin-injection.png',
    availableQuantity: 25,
  },
  {
    name: 'Vitamin AD3E Veterinary Injection',
    brand: 'ADE Forte',
    company: 'NutriVet Animal Healthcare',
    manufacturingDate: '01/02/2026',
    expiryDate: '31/01/2028',
    price: 200,
    image: '/images/medicines/ade-forte-vitamin-ad3e.png',
    availableQuantity: 25,
  },
];

const PRODUCTS = [
  {
    name: 'Calcium Mineral Mixture',
    company: 'NutriFarm Feeds',
    numberOfCages: 20,
    availableQuantity: 50,
    price: 250,
    image: '/images/products/calcium-mineral-mixture.jpg',
  },
  {
    name: 'Dairy Cattle Feed Pellets',
    company: 'Amul Cattle Feed',
    numberOfCages: 15,
    availableQuantity: 40,
    price: 420,
    image: '/images/products/dairy-cattle-feed-pellets.jpg',
  },
  {
    name: 'High Protein Feed Supplement',
    company: 'VetGrow Nutrition',
    numberOfCages: 12,
    availableQuantity: 35,
    price: 350,
    image: '/images/products/high-protein-feed-supplement.jpg',
  },
  {
    name: 'Mineral Lick Feed Block',
    company: 'FarmCare Nutrition',
    numberOfCages: 18,
    availableQuantity: 30,
    price: 180,
    image: '/images/products/mineral-lick-feed-block.jpg',
  },
  {
    name: 'Sweet Maize Cattle Feed Mix',
    company: 'GreenField Animal Nutrition',
    numberOfCages: 10,
    availableQuantity: 45,
    price: 300,
    image: '/images/products/sweet-maize-cattle-feed-mix.jpg',
  },
];

const MILK_PRODUCTS = [
  {
    name: 'Fresh Cow Milk',
    quantityLabel: '500 ml',
    price: 30,
    expiryDate: '15/12/2026',
    image: '/images/milk-products/fresh-cow-milk.jpg',
    availableQuantity: 50,
  },
  {
    name: 'Dairy Butter',
    quantityLabel: '100 g',
    price: 58,
    expiryDate: '20/01/2027',
    image: '/images/milk-products/dairy-butter.jpg',
    availableQuantity: 50,
  },
  {
    name: 'Fresh Paneer',
    quantityLabel: '200 g',
    price: 90,
    expiryDate: '17/12/2026',
    image: '/images/milk-products/fresh-paneer.jpg',
    availableQuantity: 50,
  },
  {
    name: 'Fresh Curd',
    quantityLabel: '400 g',
    price: 35,
    expiryDate: '18/12/2026',
    image: '/images/milk-products/fresh-curd.jpg',
    availableQuantity: 50,
  },
  {
    name: 'Pure Cow Ghee',
    quantityLabel: '500 ml',
    price: 320,
    expiryDate: '13/12/2027',
    image: '/images/milk-products/pure-cow-ghee.jpg',
    availableQuantity: 50,
  },
];

async function upsertCollection(Model, items, label) {
  let inserted = 0;
  let existing = 0;

  for (const item of items) {
    const result = await Model.updateOne(
      { name: item.name },
      { $setOnInsert: item },
      { upsert: true }
    );
    if (result.upsertedCount > 0) {
      inserted += 1;
    } else {
      existing += 1;
    }
  }

  const total = await Model.countDocuments();
  console.log(`${label}: ${inserted} inserted, ${existing} already present (total: ${total})`);
}

async function runSeed() {
  await connectDB();
  await upsertCollection(Medicine, MEDICINES, 'Medicines');
  await upsertCollection(Product, PRODUCTS, 'Products');
  await upsertCollection(MilkProduct, MILK_PRODUCTS, 'MilkProducts');
  await mongoose.disconnect();
  console.log('Seed completed cleanly.');
}

runSeed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
