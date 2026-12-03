import 'dotenv/config';
import mongoose from 'mongoose';
import { Drink } from './models.js';
const drinks=[
{name:'Vanilla Latte',description:'Silky espresso, steamed milk and a hint of vanilla.',price:180,stock:18,category:'Hot',image:'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85',tag:'CUSTOMER FAVOURITE'},
{name:'Cappuccino',description:'A cosy balance of espresso, milk and cloud-like foam.',price:160,stock:14,category:'Hot',image:'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=85',tag:'CLASSIC'},
{name:'Espresso',description:'A bold, beautifully balanced little pick-me-up.',price:110,stock:20,category:'Hot',image:'https://images.unsplash.com/photo-1510707577719-ae7c14805e76?auto=format&fit=crop&w=900&q=85',tag:'BOLD & BRIGHT'},
{name:'Cold Brew',description:'Slow-steeped coffee with a smooth, mellow finish.',price:190,stock:12,category:'Cold',image:'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85',tag:'CHILLED'},
{name:'Hazelnut Mocha',description:'Rich cocoa, espresso and toasted hazelnut notes.',price:210,stock:9,category:'Hot',image:'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=900&q=85',tag:'SWEET MOMENT'},
{name:'Iced Matcha',description:'Earthy matcha whisked smooth and poured over ice.',price:200,stock:10,category:'Cold',image:'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=85',tag:'FRESH PICK'}];
try{await mongoose.connect(process.env.MONGO_URI||'mongodb://127.0.0.1:27017/coffeeDB');for(const d of drinks)await Drink.updateOne({name:d.name},{$set:d},{upsert:true});console.log(`Seeded ${drinks.length} drinks into coffeeDB.`)}catch(e){console.error(e);process.exitCode=1}finally{await mongoose.disconnect()}
