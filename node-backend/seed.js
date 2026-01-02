const mongoose = require('mongoose');
require('dotenv').config();

const Product = require('./models/Product');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'nexusstore';

const products = [
    {
        name: "Valorant Radiant Account",
        category: "Gaming Accounts",
        price: 299.99,
        original_price: 399.99,
        description: "حساب فالورانت برتبة رايدنت. يتضمن سكنات حصرية ومكافآت الباتل باس ومقتنيات نادرة. وصول كامل للبريد الإلكتروني.",
        features: ["رتبة Radiant", "50+ سكن مميز", "وصول كامل للإيميل", "ضمان مدى الحياة"],
        images: ["https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80"],
        badge: "Best Seller",
        rating: 4.9,
        reviews: 234,
        in_stock: true
    },
    {
        name: "CS2 Global Elite Account",
        category: "Gaming Accounts",
        price: 189.99,
        original_price: 249.99,
        description: "حساب كاونتر سترايك 2 برتبة Global Elite. حالة Prime مفعلة مع ميداليات خدمة متعددة وسكنات أسلحة نادرة.",
        features: ["رتبة Global Elite", "Prime Status", "100+ ساعة", "ميداليات خدمة"],
        images: ["https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=800&q=80"],
        badge: "Hot",
        rating: 4.8,
        reviews: 189,
        in_stock: true
    },
    {
        name: "League of Legends Diamond+",
        category: "Gaming Accounts",
        price: 149.99,
        original_price: 199.99,
        description: "حساب ليق أوف ليجندز برتبة Diamond مع مجموعة أبطال واسعة. أكثر من 100 سكن وعناصر نادرة.",
        features: ["رتبة Diamond+", "120+ بطل", "100+ سكن", "Blue Essence جاهز"],
        images: ["https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80"],
        badge: "Popular",
        rating: 4.7,
        reviews: 312,
        in_stock: true
    },
    {
        name: "RTX 4090 Gaming Bundle",
        category: "Hardware",
        price: 1899.99,
        original_price: 2199.99,
        description: "حزمة ألعاب متكاملة تتضمن كرت شاشة RTX 4090 مع نظام تبريد متميز وإضاءة RGB.",
        features: ["24GB GDDR6X", "Factory OC", "إضاءة RGB", "ضمان 3 سنوات"],
        images: ["https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80"],
        badge: "Premium",
        rating: 5.0,
        reviews: 87,
        in_stock: true
    },
    {
        name: "Pro Gaming Mouse - Wireless",
        category: "Peripherals",
        price: 129.99,
        original_price: 159.99,
        description: "ماوس ألعاب لاسلكي احترافي. تصميم خفيف الوزن مع مستشعر 25K DPI وبطارية تدوم 70 ساعة.",
        features: ["25K DPI", "70 ساعة بطارية", "وزن 58 جرام", "RGB"],
        images: ["https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80"],
        badge: "New",
        rating: 4.6,
        reviews: 456,
        in_stock: true
    },
    {
        name: "Mechanical Keyboard RGB",
        category: "Peripherals",
        price: 179.99,
        original_price: 219.99,
        description: "كيبورد ميكانيكي مع سويتشات قابلة للتبديل. إضاءة RGB لكل مفتاح مع إطار ألمنيوم.",
        features: ["Hot-Swap", "Per-Key RGB", "إطار ألمنيوم", "ماكرو مخصص"],
        images: ["https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&q=80"],
        badge: "Deal",
        rating: 4.8,
        reviews: 278,
        in_stock: true
    },
    {
        name: "Discord Nitro - 1 Year",
        category: "Subscriptions",
        price: 89.99,
        original_price: 99.99,
        description: "اشتراك Discord Nitro لمدة سنة كاملة. يتضمن تعزيز السيرفرات والصور المتحركة والبث بجودة HD.",
        features: ["2 Server Boosts", "صورة متحركة", "بث HD", "إيموجي مخصص"],
        images: ["https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=800&q=80"],
        badge: "Value",
        rating: 4.9,
        reviews: 892,
        in_stock: true
    },
    {
        name: "Xbox Game Pass Ultimate",
        category: "Subscriptions",
        price: 44.99,
        original_price: 59.99,
        description: "اشتراك Xbox Game Pass Ultimate لمدة 3 أشهر. الوصول لمئات الألعاب على الكونسول والكمبيوتر.",
        features: ["100+ لعبة", "Cloud Gaming", "EA Play", "ألعاب يوم الإصدار"],
        images: ["https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=800&q=80"],
        badge: "Hot",
        rating: 4.7,
        reviews: 1203,
        in_stock: true
    }
];

async function seedDatabase() {
    try {
        await mongoose.connect(`${MONGO_URL}/${DB_NAME}`);
        console.log('Connected to MongoDB');
        
        // Clear existing products
        await Product.deleteMany({});
        console.log('Cleared existing products');
        
        // Insert new products
        await Product.insertMany(products);
        console.log(`Inserted ${products.length} products`);
        
        console.log('Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
}

seedDatabase();