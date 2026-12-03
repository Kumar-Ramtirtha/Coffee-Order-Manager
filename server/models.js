import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const drinkSchema = new Schema({
  name:{type:String,required:true,unique:true,trim:true},
  description:{type:String,required:true},
  price:{type:Number,required:true,min:0},
  image:{type:String,default:''},
  stock:{type:Number,default:0,min:0},
  category:{type:String,enum:['Hot','Cold'],default:'Hot'},
  tag:{type:String,default:'HOUSE FAVOURITE'}
},{timestamps:true});

const customerSchema = new Schema({
  name:{type:String,required:true,trim:true},
  mobile:{type:String,required:true,match:/^[0-9]{10}$/,index:true},
  address:{type:String,required:true,trim:true}
},{timestamps:true});

const orderSchema = new Schema({
  customer:{type:Schema.Types.ObjectId,ref:'Customer',required:true},
  customerName:{type:String,required:true},
  mobile:{type:String,required:true,match:/^[0-9]{10}$/},
  drink:{type:Schema.Types.ObjectId,ref:'Drink',required:true},
  drinkName:{type:String,required:true},
  size:{type:String,enum:['Small','Medium','Large'],required:true},
  quantity:{type:Number,required:true,min:1},
  address:{type:String,required:true},
  price:{type:Number,required:true,min:0},
  total:{type:Number,required:true,min:0},
  status:{type:String,enum:['Received','Being Prepared','Delivered'],default:'Received'}
},{timestamps:true});

const staffSchema = new Schema({
  name:{type:String,required:true,trim:true},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  password:{type:String,required:true,select:false},
  role:{type:String,enum:['staff','admin'],default:'staff'}
},{timestamps:true});

export const Drink=model('Drink',drinkSchema);
export const Customer=model('Customer',customerSchema);
export const Order=model('Order',orderSchema);
export const Staff=model('Staff',staffSchema);
