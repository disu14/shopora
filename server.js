require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors()); app.use(express.json()); app.use(express.static('public'));
const secret = process.env.JWT_SECRET || 'shopora-development-secret';

const productSchema = new mongoose.Schema({ name: String, category: String, price: Number, description: String, image: String, badge: String, stock: { type: Number, default: 0 } }, { timestamps: true });
const userSchema = new mongoose.Schema({ name: String, email: { type: String, unique: true }, password: String, role: { type: String, enum: ['admin', 'user'], default: 'user' } }, { timestamps: true });
const orderSchema = new mongoose.Schema({ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, name: String, price: Number, quantity: Number }], total: Number, status: { type: String, enum: ['Processing', 'Shipped', 'Delivered', 'Cancelled'], default: 'Processing' } }, { timestamps: true });
const Product = mongoose.model('Product', productSchema); const User = mongoose.model('User', userSchema); const Order = mongoose.model('Order', orderSchema);

const auth = (roles = []) => async (req, res, next) => { try { const token = req.headers.authorization?.replace('Bearer ', ''); const payload = jwt.verify(token, secret); req.user = await User.findById(payload.id); if (!req.user || (roles.length && !roles.includes(req.user.role))) return res.status(403).json({ message: 'Access denied' }); next(); } catch { res.status(401).json({ message: 'Please sign in' }); } };
const tokenFor = u => jwt.sign({ id: u._id, role: u.role }, secret, { expiresIn: '7d' });

app.get('/api/products', async (req, res) => res.json(await Product.find().sort({ createdAt: -1 })));
app.post('/api/products', auth(['admin']), async (req, res) => res.status(201).json(await Product.create(req.body)));
app.patch('/api/products/:id', auth(['admin']), async (req, res) => res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })));
app.delete('/api/products/:id', auth(['admin']), async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.status(204).end(); });
app.post('/api/auth/register', async (req, res) => { const { name, email, password } = req.body; if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' }); const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) }); res.status(201).json({ token: tokenFor(user), user: { name, email, role: user.role } }); });
app.post('/api/auth/login', async (req, res) => { const user = await User.findOne({ email: req.body.email }); if (!user || !(await bcrypt.compare(req.body.password, user.password))) return res.status(401).json({ message: 'Invalid email or password' }); res.json({ token: tokenFor(user), user: { name: user.name, email: user.email, role: user.role } }); });
app.get('/api/orders', auth(), async (req, res) => { const query = req.user.role === 'admin' ? {} : { user: req.user._id }; res.json(await Order.find(query).sort({ createdAt: -1 })); });
app.post('/api/orders', auth(), async (req, res) => { const ids = req.body.items.map(x => x.productId); const products = await Product.find({ _id: { $in: ids } }); const items = req.body.items.map(item => { const p = products.find(x => String(x._id) === item.productId); if (!p || p.stock < item.quantity) throw new Error('A selected item is unavailable'); p.stock -= item.quantity; p.save(); return { product: p._id, name: p.name, price: p.price, quantity: item.quantity }; }); const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0); res.status(201).json(await Order.create({ user: req.user._id, items, total })); });
app.patch('/api/orders/:id/status', auth(['admin']), async (req, res) => res.json(await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopora').then(() => app.listen(process.env.PORT || 4000, () => console.log('Shopora running on http://localhost:4000'))).catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
