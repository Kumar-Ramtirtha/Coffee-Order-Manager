// Run inside: docker exec -it javashipped-mongo mongosh coffeeDB
// CREATE
db.drinks.insertOne({name:"Seasonal Cinnamon Latte",description:"Espresso with cinnamon and steamed milk",price:195,stock:8,category:"Hot",image:"",tag:"SEASONAL"})
db.customers.insertOne({name:"Demo Customer",mobile:"9999999999",address:"Rourkela, Odisha"})
// READ
db.drinks.find({stock:{$gt:0}})
db.orders.find().sort({createdAt:-1})
// UPDATE
db.drinks.updateOne({name:"Seasonal Cinnamon Latte"},{$set:{stock:12}})
// DELETE (demo record only)
db.drinks.deleteOne({name:"Seasonal Cinnamon Latte"})
