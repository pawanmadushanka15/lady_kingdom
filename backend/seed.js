const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const slugify = require('slugify');

dotenv.config();

const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');

const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ladykingdom');
    console.log('MongoDB connected for seeding');
};

// Helper to create a category
const mkCat = (name, parent = null, level = 0, image = '') => ({
    name,
    slug: parent
        ? slugify(`${parent.slug}-${name}`, { lower: true, strict: true })
        : slugify(name, { lower: true, strict: true }),
    parent: parent ? parent._id : null,
    level,
    image,
});

const seedDB = async () => {
    try {
        await connectDB();

        // Clear existing data
        await User.deleteMany();
        await Category.deleteMany();
        await Product.deleteMany();
        await Order.deleteMany();

        // ===== ADMIN USER =====
        const admin = await User.create({
            name: 'Admin',
            email: 'admin@dnfactory.lk',
            password: 'admin123',
            role: 'admin',
        });

        // ===== CATEGORIES =====
        // 1. Sarees
        const sarees = await Category.create(mkCat('Sarees', null, 0, '/images/cat-sarees.png'));
        const weddingSarees = await Category.create(mkCat('Wedding Sarees', sarees, 1));
        const lehenga = await Category.create(mkCat('Lehenga', sarees, 1));
        const handloomSarees = await Category.create(mkCat('Handloom Sarees', sarees, 1));
        const batikSarees = await Category.create(mkCat('Batik Sarees', sarees, 1));
        const indianSarees = await Category.create(mkCat('Indian Sarees', sarees, 1));

        // 2. Bags & Wallets
        const bags = await Category.create(mkCat('Bags & Wallets', null, 0, '/images/cat-bags.png'));
        const handBags = await Category.create(mkCat('Hand Bags', bags, 1));
        const shoulderBags = await Category.create(mkCat('Shoulder Bags', bags, 1));
        const lunchBags = await Category.create(mkCat('Lunch Bags', bags, 1));
        const wallets = await Category.create(mkCat('Wallets', bags, 1));
        const gentsWallets = await Category.create(mkCat('Gents Wallets', wallets, 2));
        const ladiesWallets = await Category.create(mkCat('Ladies Wallets', wallets, 2));

        // 3. Soft Toys
        const softToys = await Category.create(mkCat('Soft Toys', null, 0, '/images/cat-soft-toys.png'));

        // 4. Gift Items
        const giftItems = await Category.create(mkCat('Gift Items', null, 0, '/images/cat-gift-items.png'));

        // 5. Ladies Fashion
        const ladiesFashion = await Category.create(mkCat('Ladies Fashion', null, 0, '/images/cat-ladies-fashion.png'));
        const hairClips = await Category.create(mkCat('Hair Clips', ladiesFashion, 1));
        const lHairBands = await Category.create(mkCat('Hair Bands', ladiesFashion, 1));
        const fashionEarrings = await Category.create(mkCat('Fashion Earrings', ladiesFashion, 1));
        const casualEarrings = await Category.create(mkCat('Casual Earrings', ladiesFashion, 1));
        const bangles = await Category.create(mkCat('Bangles', ladiesFashion, 1));
        const lNecklaces = await Category.create(mkCat('Necklaces', ladiesFashion, 1));
        const lWatches = await Category.create(mkCat('Watches', ladiesFashion, 1));
        const lRings = await Category.create(mkCat('Rings', ladiesFashion, 1));
        const mottu = await Category.create(mkCat('Mottu', ladiesFashion, 1));

        // 6. Cosmetics
        const cosmetics = await Category.create(mkCat('Cosmetics', null, 0, '/images/cat-cosmetics.png'));
        const faceCare = await Category.create(mkCat('Face Care', cosmetics, 1));
        const makeup = await Category.create(mkCat('Makeup', faceCare, 2));
        const lipCare = await Category.create(mkCat('Lip Care', faceCare, 2));
        const eyeCare = await Category.create(mkCat('Eye Care', faceCare, 2));
        const faceCream = await Category.create(mkCat('Face Cream', faceCare, 2));
        const bodyCare = await Category.create(mkCat('Body Care', cosmetics, 1));
        const hairCare = await Category.create(mkCat('Hair Care', cosmetics, 1));
        const perfumes = await Category.create(mkCat('Perfumes', cosmetics, 1));

        // 7. Gents Fashion
        const gentsFashion = await Category.create(mkCat('Gents Fashion', null, 0, '/images/cat-gents-fashion.png'));
        const gEarrings = await Category.create(mkCat('Earrings', gentsFashion, 1));
        const gHairBands = await Category.create(mkCat('Hair Bands', gentsFashion, 1));
        const gNecklaces = await Category.create(mkCat('Necklaces', gentsFashion, 1));
        const bracelets = await Category.create(mkCat('Bracelets', gentsFashion, 1));
        const gRings = await Category.create(mkCat('Rings', gentsFashion, 1));
        const gWatches = await Category.create(mkCat('Watches', gentsFashion, 1));

        // 8-15. Simple top-level categories
        const umbrellas = await Category.create(mkCat('Umbrellas', null, 0, '/images/cat-umbrellas.png'));
        const wallArts = await Category.create(mkCat('Wall Arts', null, 0, '/images/cat-wall-arts.png'));
        const keyTags = await Category.create(mkCat('Key Tags', null, 0, '/images/cat-key-tags.png'));
        const partyDeco = await Category.create(mkCat('Party Decorations', null, 0, '/images/cat-party-decorations.png'));
        const flowerItems = await Category.create(mkCat('Flower Items', null, 0, '/images/cat-flower-items.png'));
        const toys = await Category.create(mkCat('Toys', null, 0, '/images/cat-toys.png'));
        const stationery = await Category.create(mkCat('Stationery', null, 0, '/images/cat-stationery.png'));
        const others = await Category.create(mkCat('Others', null, 0, '/images/cat-others.png'));

        console.log('✅ Categories created:', await Category.countDocuments());

        // ===== SAMPLE PRODUCTS =====
        const products = [
            // Sarees
            {
                name: 'Elegant Bridal Silk Saree',
                description: 'Premium silk bridal saree with intricate gold zari work. Perfect for wedding ceremonies.',
                price: 15000,
                compareAtPrice: 18500,
                category: weddingSarees._id,
                sizes: ['Free Size'],
                colors: ['Red', 'Maroon', 'Gold'],
                stock: 15,
                featured: true,
                rating: 4.8,
                numReviews: 24,
                images: ['/images/prod-bridal-silk.png'],
            },
            {
                name: 'Handloom Cotton Saree',
                description: 'Authentic handloom cotton saree crafted by skilled artisans. Lightweight and comfortable.',
                price: 4500,
                compareAtPrice: 5500,
                category: handloomSarees._id,
                sizes: ['Free Size'],
                colors: ['White', 'Blue', 'Green'],
                stock: 30,
                featured: true,
                rating: 4.5,
                numReviews: 18,
                images: ['/images/prod-handloom-cotton.png'],
            },
            {
                name: 'Batik Print Designer Saree',
                description: 'Hand-painted batik saree with traditional Sri Lankan patterns.',
                price: 6800,
                compareAtPrice: 8000,
                category: batikSarees._id,
                sizes: ['Free Size'],
                colors: ['Blue', 'Brown', 'Purple'],
                stock: 20,
                featured: false,
                rating: 4.3,
                numReviews: 12,
            },
            {
                name: 'Indian Banarasi Silk Saree',
                description: 'Luxurious Banarasi silk saree imported from India with refined weave patterns.',
                price: 12000,
                compareAtPrice: 14500,
                category: indianSarees._id,
                sizes: ['Free Size'],
                colors: ['Pink', 'Purple', 'Orange'],
                stock: 10,
                featured: true,
                rating: 4.9,
                numReviews: 30,
                images: ['/images/prod-banarasi-silk.png'],
            },
            {
                name: 'Bridal Lehenga Set',
                description: 'Stunning lehenga set with embroidered blouse and dupatta. Made for the modern bride.',
                price: 25000,
                compareAtPrice: 30000,
                category: lehenga._id,
                sizes: ['S', 'M', 'L', 'XL'],
                colors: ['Red', 'Pink', 'Gold'],
                stock: 8,
                featured: true,
                rating: 4.7,
                numReviews: 15,
                images: ['/images/prod-lehenga.png'],
            },
            // Bags
            {
                name: 'Premium Leather Hand Bag',
                description: 'Genuine leather hand bag with multiple compartments. Stylish and spacious.',
                price: 5500,
                compareAtPrice: 7000,
                category: handBags._id,
                sizes: ['One Size'],
                colors: ['Black', 'Brown', 'Tan'],
                stock: 25,
                featured: true,
                rating: 4.6,
                numReviews: 22,
            },
            {
                name: 'Canvas Shoulder Bag',
                description: 'Trendy canvas shoulder bag perfect for everyday use.',
                price: 2800,
                compareAtPrice: 3500,
                category: shoulderBags._id,
                sizes: ['One Size'],
                colors: ['Beige', 'Navy', 'Olive'],
                stock: 40,
                featured: false,
                rating: 4.2,
                numReviews: 16,
            },
            {
                name: 'Insulated Lunch Bag',
                description: 'Thermal insulated lunch bag to keep your meals fresh all day.',
                price: 1200,
                compareAtPrice: 1500,
                category: lunchBags._id,
                sizes: ['One Size'],
                colors: ['Pink', 'Blue', 'Black'],
                stock: 50,
                featured: false,
                rating: 4.0,
                numReviews: 8,
            },
            {
                name: 'Gents Leather Wallet',
                description: 'Classic bifold leather wallet with card slots and coin pocket.',
                price: 2200,
                compareAtPrice: 2800,
                category: gentsWallets._id,
                sizes: ['One Size'],
                colors: ['Black', 'Brown'],
                stock: 35,
                featured: false,
                rating: 4.4,
                numReviews: 20,
            },
            {
                name: 'Ladies Designer Wallet',
                description: 'Elegant ladies wallet with zipper closure and multiple card slots.',
                price: 1800,
                compareAtPrice: 2500,
                category: ladiesWallets._id,
                sizes: ['One Size'],
                colors: ['Pink', 'Red', 'Black'],
                stock: 30,
                featured: false,
                rating: 4.3,
                numReviews: 14,
            },
            // Ladies Fashion
            {
                name: 'Crystal Fashion Earrings Set',
                description: 'Beautiful crystal earrings set with rhinestone detailing. Perfect for parties.',
                price: 1500,
                compareAtPrice: 2000,
                category: fashionEarrings._id,
                sizes: ['One Size'],
                colors: ['Silver', 'Gold', 'Rose Gold'],
                stock: 50,
                featured: true,
                rating: 4.5,
                numReviews: 28,
                images: ['/images/prod-crystal-earrings.png'],
            },
            {
                name: 'Gold Plated Bangles Set',
                description: 'Set of 6 gold plated bangles with traditional designs.',
                price: 2500,
                compareAtPrice: 3200,
                category: bangles._id,
                sizes: ['2.4', '2.6', '2.8'],
                colors: ['Gold'],
                stock: 25,
                featured: false,
                rating: 4.6,
                numReviews: 19,
            },
            {
                name: 'Pearl Necklace Set',
                description: 'Elegant pearl necklace and earring set for formal occasions.',
                price: 3500,
                compareAtPrice: 4500,
                category: lNecklaces._id,
                sizes: ['One Size'],
                colors: ['White', 'Cream'],
                stock: 15,
                featured: true,
                rating: 4.7,
                numReviews: 25,
            },
            {
                name: 'Decorative Hair Clips Pack',
                description: 'Pack of 12 assorted decorative hair clips with floral designs.',
                price: 800,
                compareAtPrice: 1200,
                category: hairClips._id,
                sizes: ['One Size'],
                colors: ['Mixed'],
                stock: 60,
                featured: false,
                rating: 4.1,
                numReviews: 10,
            },
            {
                name: 'Ladies Rose Gold Watch',
                description: 'Stylish rose gold analog watch with diamond-studded dial.',
                price: 4500,
                compareAtPrice: 5500,
                category: lWatches._id,
                sizes: ['One Size'],
                colors: ['Rose Gold'],
                stock: 12,
                featured: true,
                rating: 4.8,
                numReviews: 32,
            },
            // Cosmetics
            {
                name: 'Matte Lipstick Collection',
                description: 'Set of 6 long-lasting matte lipsticks in trending shades.',
                price: 2800,
                compareAtPrice: 3500,
                category: lipCare._id,
                sizes: ['One Size'],
                colors: ['Mixed Shades'],
                stock: 40,
                featured: false,
                rating: 4.4,
                numReviews: 22,
            },
            {
                name: 'Moisturizing Face Cream',
                description: 'Natural ingredients face cream for deep hydration and glow.',
                price: 1500,
                compareAtPrice: 1800,
                category: faceCream._id,
                sizes: ['50ml', '100ml'],
                colors: [],
                stock: 55,
                featured: false,
                rating: 4.2,
                numReviews: 15,
            },
            {
                name: 'Premium Perfume for Women',
                description: 'Long-lasting floral perfume with notes of jasmine and rose.',
                price: 3800,
                compareAtPrice: 4500,
                category: perfumes._id,
                sizes: ['50ml', '100ml'],
                colors: [],
                stock: 20,
                featured: true,
                rating: 4.6,
                numReviews: 18,
            },
            // Gents Fashion
            {
                name: 'Mens Silver Chain Necklace',
                description: 'Sterling silver chain necklace with modern minimalist design.',
                price: 3200,
                compareAtPrice: 4000,
                category: gNecklaces._id,
                sizes: ['18 inch', '20 inch', '22 inch'],
                colors: ['Silver'],
                stock: 18,
                featured: false,
                rating: 4.5,
                numReviews: 14,
            },
            {
                name: 'Leather Bracelet for Men',
                description: 'Handcrafted genuine leather bracelet with stainless steel clasp.',
                price: 1800,
                compareAtPrice: 2200,
                category: bracelets._id,
                sizes: ['S', 'M', 'L'],
                colors: ['Black', 'Brown'],
                stock: 30,
                featured: false,
                rating: 4.3,
                numReviews: 11,
            },
            {
                name: 'Gents Digital Sports Watch',
                description: 'Waterproof digital sports watch with multiple functions.',
                price: 3500,
                compareAtPrice: 4200,
                category: gWatches._id,
                sizes: ['One Size'],
                colors: ['Black', 'Blue', 'Green'],
                stock: 22,
                featured: true,
                rating: 4.4,
                numReviews: 20,
            },
            // Other categories
            {
                name: 'Giant Teddy Bear',
                description: 'Super soft giant teddy bear, 4 feet tall. Perfect gift for loved ones.',
                price: 4500,
                compareAtPrice: 5500,
                category: softToys._id,
                sizes: ['4 ft'],
                colors: ['Brown', 'White', 'Pink'],
                stock: 12,
                featured: true,
                rating: 4.8,
                numReviews: 35,
            },
            {
                name: 'Premium Gift Hamper',
                description: 'Curated gift hamper with chocolates, candles, and gift card.',
                price: 3500,
                compareAtPrice: 4200,
                category: giftItems._id,
                sizes: ['One Size'],
                colors: [],
                stock: 20,
                featured: false,
                rating: 4.5,
                numReviews: 16,
            },
            {
                name: 'Compact Folding Umbrella',
                description: 'Windproof compact umbrella with auto open/close mechanism.',
                price: 1500,
                compareAtPrice: 2000,
                category: umbrellas._id,
                sizes: ['One Size'],
                colors: ['Black', 'Navy', 'Red', 'Purple'],
                stock: 45,
                featured: false,
                rating: 4.2,
                numReviews: 12,
            },
            {
                name: 'Mandala Wall Art Canvas',
                description: 'Beautiful mandala design canvas wall art for home decor.',
                price: 2800,
                compareAtPrice: 3500,
                category: wallArts._id,
                sizes: ['12x12', '18x18', '24x24'],
                colors: ['Multi'],
                stock: 18,
                featured: false,
                rating: 4.6,
                numReviews: 9,
            },
            {
                name: 'Birthday Party Decoration Kit',
                description: 'Complete birthday party decoration with balloons, banners, and streamers.',
                price: 2200,
                compareAtPrice: 2800,
                category: partyDeco._id,
                sizes: ['One Set'],
                colors: ['Pink', 'Blue', 'Gold'],
                stock: 30,
                featured: false,
                rating: 4.3,
                numReviews: 14,
            },
        ];

        // Create products with slugs
        for (const p of products) {
            p.slug = slugify(p.name, { lower: true, strict: true }) + '-' + Date.now();
            await Product.create(p);
        }

        console.log('✅ Products created:', products.length);

        // ===== SAMPLE ORDERS =====
        const allProducts = await Product.find().limit(5);
        const orders = [];
        const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

        for (let i = 0; i < 5; i++) {
            const orderProducts = allProducts.slice(0, 2 + (i % 3));
            const orderItems = orderProducts.map(p => ({
                product: p._id,
                name: p.name,
                price: p.price,
                quantity: 1 + (i % 3),
                size: p.sizes[0] || '',
                color: p.colors[0] || '',
            }));

            const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
            const shippingPrice = subtotal > 5000 ? 0 : 350;

            orders.push({
                customerName: `Customer ${i + 1}`,
                customerEmail: `customer${i + 1}@example.com`,
                customerPhone: `077${String(1000000 + i).slice(0, 7)}`,
                orderItems,
                shippingAddress: {
                    address: `${100 + i} Main Street`,
                    city: ['Colombo', 'Kandy', 'Galle', 'Jaffna', 'Matara'][i],
                    postalCode: `${10000 + i * 100}`,
                    district: 'Western',
                },
                totalPrice: subtotal + shippingPrice,
                shippingPrice,
                status: statuses[i],
                paymentMethod: i % 2 === 0 ? 'cod' : 'bank_transfer',
                createdAt: new Date(Date.now() - i * 86400000 * 2),
            });
        }

        await Order.insertMany(orders);
        console.log('✅ Orders created:', orders.length);

        console.log('\n🎉 Database seeded successfully!');
        console.log('Admin Login: admin@dnfactory.lk / admin123');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding error:', error);
        process.exit(1);
    }
};

seedDB();
