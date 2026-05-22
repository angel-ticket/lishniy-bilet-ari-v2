const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/lishniy_bilet';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch(err => console.error('MongoDB error:', err.message));

// Models
const Event = mongoose.model('Event', new mongoose.Schema({
  title: { type: String, required: true },
  location: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, default: '' },
  venue: { type: String, default: '' },
  image: { type: String, default: '' },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  country: { type: String, default: 'ru' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}));

const Lead = mongoose.model('Lead', new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  source: { type: String, default: 'website' },
  createdAt: { type: Date, default: Date.now }
}));

const Ticket = mongoose.model('Ticket', new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  eventTitle: { type: String, required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sellerName: { type: String, required: true },
  sellerPhone: { type: String, required: true },
  section: { type: String, default: '' },
  row: { type: String, default: '' },
  seat: { type: String, default: '' },
  price: { type: Number, required: true },
  originalPrice: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  status: { type: String, enum: ['available', 'reserved', 'sold', 'cancelled'], default: 'available' },
  country: { type: String, default: 'ru' },
  createdAt: { type: Date, default: Date.now }
}));

const User = mongoose.model('User', new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  name: { type: String, default: '' },
  email: { type: String, default: '' },
  isSeller: { type: Boolean, default: false },
  sellerStatus: { type: String, enum: ['none', 'pending', 'verified'], default: 'none' },
  country: { type: String, default: 'ru' },
  referralCode: { type: String, unique: true, sparse: true },
  referralBalance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
}));

const Order = mongoose.model('Order', new mongoose.Schema({
  ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyerName: { type: String, required: true },
  buyerPhone: { type: String, required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  commission: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'paid', 'confirmed', 'completed', 'cancelled', 'disputed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
}));

// Auto-seed events
mongoose.connection.once('open', async () => {
  const count = await Event.countDocuments();
  if (count === 0) {
    await Event.insertMany([
      { title: 'Hans Zimmer — Live', location: 'Санкт-Петербург', date: '24 мая', time: '19:00', venue: 'СКА Арена', image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400&h=250&fit=crop', category: 'Концерты', description: 'Легендарный композитор' },
      { title: 'Мюзикл «Парфюмер»', location: 'Москва', date: '21 мая', time: '19:30', venue: 'Театр Романтика', image: 'https://images.unsplash.com/photo-1514306191717-452ec28c7874?w=400&h=250&fit=crop', category: 'Театры', description: 'Мюзикл по роману Зюскинда' },
      { title: 'Полина Гагарина', location: 'Уфа', date: '24 мая', time: '20:00', venue: 'Конгресс-холл', image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=400&h=250&fit=crop', category: 'Концерты', description: 'Сольный концерт' },
      { title: 'Иванушки International', location: 'Красноярск', date: '24 мая', time: '19:00', venue: 'ДК', image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=400&h=250&fit=crop', category: 'Концерты', description: 'Лучшие хиты' },
      { title: 'Thomas Mraz', location: 'Москва', date: '23 мая', time: '20:00', venue: 'Клуб 1930', image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=250&fit=crop', category: 'Концерты', description: 'Сольный концерт' },
      { title: '«Гамлет»', location: 'Москва', date: '20 мая', time: '19:00', venue: 'Театр Маяковского', image: 'https://images.unsplash.com/photo-1503095395645-2ba-ee29c7e7e74?w=400&h=250&fit=crop', category: 'Театры', description: 'Классика Шекспира' },
      { title: 'Stand Up: Баттл', location: 'Москва', date: '25 мая', time: '20:00', venue: 'Клуб StandUp', image: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=400&h=250&fit=crop', category: 'Стендап', description: 'Битва комиков' },
      { title: 'Ван Гог. Ожившие полотна', location: 'Санкт-Петербург', date: 'до 30 июня', time: '10:00-22:00', venue: 'Манеж', image: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=400&h=250&fit=crop', category: 'Выставки', description: 'Мультимедийная выставка' },
    ]);
    console.log('Auto-seeded 8 events');
  }
});

// Routes
app.get('/api/events', async (req, res) => {
  const { category, search } = req.query;
  const filter = { isActive: true };
  if (category && category !== 'Все') filter.category = category;
  if (search) filter.$or = [{ title: { $regex: search, $options: 'i' } }, { location: { $regex: search, $options: 'i' } }];
  const events = await Event.find(filter).sort({ createdAt: -1 });
  res.json(events);
});

app.get('/api/events/:id', async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ error: 'Not found' });
  res.json(event);
});

app.get('/api/tickets', async (req, res) => {
  const tickets = await Ticket.find(req.query).sort({ createdAt: -1 });
  res.json(tickets);
});

app.post('/api/tickets', async (req, res) => {
  const ticket = new Ticket(req.body);
  await ticket.save();
  res.status(201).json(ticket);
});

app.post('/api/users/register', async (req, res) => {
  const { phone, name, country } = req.body;
  let user = await User.findOne({ phone });
  if (user) return res.json({ user, exists: true });
  const referralCode = 'LB' + Math.random().toString(36).substring(2, 8).toUpperCase();
  user = new User({ phone, name, country, referralCode });
  await user.save();
  res.status(201).json({ user, exists: false });
});

app.get('/api/users/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json(user);
});

app.post('/api/leads', async (req, res) => {
  try {
    const lead = new Lead(req.body);
    await lead.save();
    res.status(201).json({ success: true, lead });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/leads', async (req, res) => {
  const leads = await Lead.find().sort({ createdAt: -1 });
  res.json(leads);
});

app.get('/api/leads/count', async (req, res) => {
  const count = await Lead.countDocuments();
  res.json({ count });
});

app.post('/api/orders', async (req, res) => {
  const order = new Order({ ...req.body, status: 'pending' });
  await order.save();
  await Ticket.findByIdAndUpdate(req.body.ticketId, { status: 'reserved' });
  res.status(201).json(order);
});

app.get('/api/orders', async (req, res) => {
  const orders = await Order.find(req.query).sort({ createdAt: -1 });
  res.json(orders);
});

app.get('/api/stats', async (req, res) => {
  const [leads, sales, users, tickets, revenue] = await Promise.all([
    Lead.countDocuments(),
    Order.countDocuments(),
    User.countDocuments(),
    Ticket.countDocuments(),
    Order.aggregate([{ $match: { status: { $in: ['paid', 'completed'] } } }, { $group: { _id: null, total: { $sum: '$commission' } } }])
  ]);
  res.json({ leads, sales, users, tickets, revenue: revenue[0]?.total || 0 });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.get('/', (req, res) => {
  res.json({ name: 'Лишний Билет API', version: '1.0.0', status: 'running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
