import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Drink, Customer, Order, Staff } from './models.js';

const app=express();
const PORT=process.env.PORT || 5000;
const JWT_SECRET=process.env.JWT_SECRET;
const allowedOrigins=(process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(x=>x.trim());
app.use(cors({origin:(origin,cb)=>{if(!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return cb(null,true); cb(new Error('Origin not allowed by CORS'));}}));
app.use(express.json({limit:'1mb'}));
const statuses=['Received','Being Prepared','Delivered'];
const asyncRoute=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);

function requireAuth(req,res,next){
  const header=req.headers.authorization || '';
  const token=header.startsWith('Bearer ')?header.slice(7):null;
  if(!token) return res.status(401).json({message:'Authentication required. Please log in.'});
  try{req.staff=jwt.verify(token,JWT_SECRET);next();}
  catch{return res.status(401).json({message:'Invalid or expired token. Please log in again.'});}
}
const validObjectId=id=>mongoose.isValidObjectId(id);

app.get('/api/health',(req,res)=>res.json({ok:true,service:'JavaShipped API'}));

// Staff registration and login
app.post('/api/auth/register',asyncRoute(async(req,res)=>{
  const {name,email,password}=req.body;
  if(!name?.trim() || !email?.trim() || !password) return res.status(400).json({message:'Name, email and password are required.'});
  if(password.length<6) return res.status(400).json({message:'Password must contain at least 6 characters.'});
  const normalized=email.trim().toLowerCase();
  if(await Staff.exists({email:normalized})) return res.status(409).json({message:'An account with this email already exists.'});
  const staff=await Staff.create({name:name.trim(),email:normalized,password:await bcrypt.hash(password,12)});
  res.status(201).json({message:'Staff account created. Please log in.',staff:{id:staff._id,name:staff.name,email:staff.email}});
}));
app.post('/api/auth/login',asyncRoute(async(req,res)=>{
  const {email,password}=req.body;
  if(!email || !password) return res.status(400).json({message:'Email and password are required.'});
  const staff=await Staff.findOne({email:email.trim().toLowerCase()}).select('+password');
  if(!staff || !(await bcrypt.compare(password,staff.password))) return res.status(401).json({message:'Invalid credentials.'});
  const token=jwt.sign({id:String(staff._id),name:staff.name,email:staff.email,role:staff.role},JWT_SECRET,{expiresIn:'8h'});
  res.json({message:'Login successful.',token,staff:{id:staff._id,name:staff.name,email:staff.email,role:staff.role}});
}));
app.get('/api/auth/me',requireAuth,(req,res)=>res.json({staff:req.staff}));

// Public menu and customer order workflows
app.get('/api/drinks',asyncRoute(async(req,res)=>res.json({drinks:await Drink.find().sort({name:1})})));
app.post('/api/orders',asyncRoute(async(req,res)=>{
  const {customerName,mobile,drinkId,size='Medium',quantity=1,address}=req.body;
  if(!customerName?.trim() || !mobile || !drinkId || !address?.trim()) return res.status(400).json({message:'Please complete all required fields.'});
  if(!/^[0-9]{10}$/.test(String(mobile))) return res.status(400).json({message:'Mobile number must contain exactly 10 digits.'});
  if(!['Small','Medium','Large'].includes(size)) return res.status(400).json({message:'Size must be Small, Medium or Large.'});
  const qty=Number(quantity);
  if(!Number.isInteger(qty)||qty<1) return res.status(400).json({message:'Quantity must be at least 1.'});
  if(!validObjectId(drinkId)) return res.status(400).json({message:'Invalid drink ID.'});
  const drink=await Drink.findOneAndUpdate({_id:drinkId,stock:{$gte:qty}},{$inc:{stock:-qty}},{new:true});
  if(!drink){const exists=await Drink.findById(drinkId);return res.status(409).json({message:exists?'Out of stock':'Drink not found.'});}
  try{
    let customer=await Customer.findOne({mobile});
    if(!customer) customer=await Customer.create({name:customerName.trim(),mobile,address:address.trim()});
    else {customer.name=customerName.trim();customer.address=address.trim();await customer.save();}
    const order=await Order.create({customer:customer._id,customerName:customer.name,mobile,drink:drink._id,drinkName:drink.name,size,quantity:qty,address:address.trim(),price:drink.price,total:drink.price*qty,status:'Received'});
    res.status(201).json({message:'Order received',order});
  }catch(error){await Drink.updateOne({_id:drink._id},{$inc:{stock:qty}});throw error;}
}));
app.get('/api/orders/customer/:mobile',asyncRoute(async(req,res)=>{
  if(!/^[0-9]{10}$/.test(req.params.mobile)) return res.status(400).json({message:'Enter a valid 10-digit mobile number.'});
  res.json({orders:await Order.find({mobile:req.params.mobile}).sort({createdAt:-1})});
}));
app.get('/api/orders',asyncRoute(async(req,res)=>res.json({orders:await Order.find().sort({createdAt:-1})})));
app.delete('/api/orders/:id',asyncRoute(async(req,res)=>{
  if(!validObjectId(req.params.id)) return res.status(400).json({message:'Invalid order ID.'});
  const order=await Order.findById(req.params.id);
  if(!order) return res.status(404).json({message:'Order not found.'});
  if(order.status!=='Received') return res.status(409).json({message:'Only Received orders can be cancelled.'});
  await Drink.updateOne({_id:order.drink},{$inc:{stock:order.quantity}});
  await Order.deleteOne({_id:order._id});
  res.json({message:'Order cancelled and stock restored.'});
}));

// Kitchen/admin APIs require a valid staff JWT
app.get('/api/admin/orders',requireAuth,asyncRoute(async(req,res)=>res.json({orders:await Order.find().sort({createdAt:-1})})));
app.patch('/api/orders/:id/status',requireAuth,asyncRoute(async(req,res)=>{
  if(!validObjectId(req.params.id)) return res.status(400).json({message:'Invalid order ID.'});
  const {status}=req.body;
  if(!statuses.includes(status)) return res.status(400).json({message:'Invalid status.'});
  const order=await Order.findById(req.params.id);
  if(!order) return res.status(404).json({message:'Order not found.'});
  const current=statuses.indexOf(order.status),target=statuses.indexOf(status);
  if(target!==current+1) return res.status(400).json({message:'Order status must follow Received → Being Prepared → Delivered.'});
  order.status=status; await order.save(); res.json({order});
}));
app.get('/api/analytics',requireAuth,asyncRoute(async(req,res)=>{
  const [totalOrders,totalSales,counts,drinks]=await Promise.all([
    Order.countDocuments(),
    Order.aggregate([{$group:{_id:null,total:{$sum:'$total'}}}]),
    Order.aggregate([{$group:{_id:'$drink',count:{$sum:1}}}]),
    Drink.find().select('name price stock')
  ]);
  const byId=new Map(counts.map(x=>[String(x._id),x]));
  res.json({totalOrders,totalSales:totalSales[0]?.total||0,drinks:drinks.map(d=>({_id:d._id,name:d.name,price:d.price,stock:d.stock,count:byId.get(String(d._id))?.count||0}))});
}));

app.use((err,req,res,next)=>{
  if(err?.name==='ValidationError') return res.status(400).json({message:err.message});
  if(err?.code===11000) return res.status(409).json({message:'A record with this value already exists.'});
  if(err?.message==='Origin not allowed by CORS') return res.status(403).json({message:'Origin not allowed.'});
  console.error(err);
  res.status(500).json({message:'Something went wrong on the server.'});
});
if(!JWT_SECRET){console.error('JWT_SECRET is missing. Add it to server/.env');process.exit(1);}
mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/coffeeDB')
 .then(()=>app.listen(PORT,()=>console.log(`JavaShipped API listening on ${PORT}`)))
 .catch(e=>{console.error('MongoDB connection failed:',e.message);process.exit(1)});
