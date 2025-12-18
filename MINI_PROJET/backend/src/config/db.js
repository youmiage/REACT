import mysql from "mysql2/promise";

export const db = await mysql.createConnection({
  host: "localhost",
  user: "root",      
  password: "19882025",     
  database: "products_api"
});

console.log("MySQL connected");
