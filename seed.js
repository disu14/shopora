require('dotenv').config(); const mongoose = require('mongoose'); const bcrypt = require('bcryptjs');
const Product = mongoose.model('Product', new mongoose.Schema({ name:String, category:String, price:Number, description:String, image:String, badge:String, stock:Number }, { timestamps:true }));
const User = mongoose.model('User', new mongoose.Schema({ name:String,email:String,password:String,role:String }));
const products = [
 {name:'Nimbus Runner',category:'Footwear',price:129,description:'Cloud-soft everyday trainers engineered for motion.',image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85',badge:'Best seller',stock:18},
 {name:'Studio Headphones',category:'Audio',price:189,description:'Immersive sound with all-day comfort.',image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85',badge:'New',stock:12},
 {name:'Arc Carry',category:'Accessories',price:89,description:'A refined daily bag for work and weekends.',image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85',badge:'Limited',stock:7},
 {name:'Form Watch',category:'Wearables',price:249,description:'Your daily rhythm, beautifully measured.',image:'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=700&q=85',badge:'Popular',stock:9}
];
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopora').then(async()=>{ await Product.deleteMany({}); await Product.insertMany(products); await User.findOneAndUpdate({email:'admin@shopora.dev'},{name:'Shopora Admin',email:'admin@shopora.dev',password:await bcrypt.hash('admin123',10),role:'admin'},{upsert:true}); console.log('Seeded products. Admin: admin@shopora.dev / admin123'); mongoose.disconnect(); });
