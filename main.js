const express = require("express");
const mysql2 = require("mysql2")
const app = express();
const port = 3000;
const db = mysql2.createConnection({
    host: '127.0.0.1',
    port: '3306',
    database: 'retail_store',
    user: 'root',
    password: '',
})
db.connect((error) => {
    if (error) {
        console.log("Fail to connect to ")
    }
    else {
        console.log("DataBase connected successfully")
    }
})
//1-create Tables 
const suppliersTableSql=`
CREATE TABLE IF NOT EXISTS Suppliers (
  SupplierID INT PRIMARY KEY AUTO_INCREMENT,
  SupplierName VARCHAR(100),
  ContactNumber VARCHAR(20)
)
`;
const  productsTableSql=`
CREATE TABLE IF NOT EXISTS Products (
  ProductID INT PRIMARY KEY AUTO_INCREMENT,
  ProductName VARCHAR(100) NOT NULL,
  Price DECIMAL(10,2),
  StockQuantity INT,
  SupplierID INT,
  FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
)
`;


const salesTableSql=`
CREATE TABLE IF NOT EXISTS Sales (
  SaleID INT PRIMARY KEY AUTO_INCREMENT,
  ProductID INT,
  QuantitySold INT,
  SaleDate DATE,
  FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
)
`;
db.execute(suppliersTableSql);
db.execute(productsTableSql);
db.execute(salesTableSql);
console.log({ Q1: "Tables created " });


//2- Add a column “Category” to the Products table
const addSql = `ALTER TABLE PRODUCTS ADD COLUMN CATEGORY VARCHAR(50)`
db.execute(addSql, (error, result) => {
    if (error) {


        console.log(`internal Server error`, error);
    }
    else {
        if (result.affectedRows > 0) {
            console.log({ Q2: ' category added successfully' })
        }

    }

})
//Q3- Remove the “Category” column from Products
const dropSql = `ALTER TABLE PRODUCTS DROP COLUMN CATEGORY`
db.execute(dropSql, (error) => {
    if (error) {
        return error;
    }
    else {
        console.log({ Q3: "category column dropped  successfully" })

    }
})
//Q4:Change “ContactNumber” column in Suppliers to VARCHAR
const changeSql = `ALTER TABLE SUPPLIERS MODIFY ContactNumber VARCHAR (15)`
db.execute(changeSql, (error, result) => {
    if (error) {
        console.log(`internal server error `, error)
    }
    else {
        console.log({ Q4: `ContactNumber length is updated to 15` })
    }
})
//Q5- Add a NOT NULL constraint to ProductName 
console.log({Q5:`Not null is a default value for attribute in Database`})
//........................................................................................
//Q6- Perform Basic Inserts 
//6-a. Add a supplier with the name 'FreshFoods' and contact number '01001234567'.
db.execute(
  `INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)`,
  ['FreshFoods', '01001234567']
,(error)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q6_a:`record added in Suppliers Table`})
    }
});
//6.b. Insert the following three products, all provided by 'FreshFoods':
//i. 'Milk' with a price of 15.00 and stock quantity of 50.
db.execute(
  `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
   VALUES (?, ?, ?, ?)`,
  ['Milk', 15.00, 50, 1]
,(error)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q6_b_i:`record added in Products Table`})
    }
});
//ii. 'Bread' with a price of 10.00 and stock quantity of 30.
db.execute(
  `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
   VALUES (?, ?, ?, ?)`,
  ['Bread', 10.00, 30, 1]
,(error)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q6_b_ii:`record added in Products Table`})
    }
});
//iii. 'Eggs' with a price of 20.00 and stock quantity of 40.


db.execute(
  `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
   VALUES (?, ?, ?, ?)`,
  ['Eggs', 20.00, 40, 1]
,(error)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q6_b_iii:`record added in Products Table`})
    }
});
//c. Add a record for the sale of 2 units of 'Milk' made on '2025-05-20'.
db.execute(
  `INSERT INTO Sales (ProductID, QuantitySold, SaleDate)
   VALUES (?, ?, ?)`,
  [1, 2, '2025-05-20']
);
//.............................................................
//
db.execute(
  `UPDATE Products SET Price = ? WHERE ProductName = ?`,
  [25.00, 'Bread']
,(error)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q7:`Bread's price is updated to25.00`})
    }
});
//...............................................................
//Q8-Delete the product 'Eggs'
db.execute(
  `DELETE FROM Products WHERE ProductName = ?`,
  ['Eggs']
,(error)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q8:`Egg product  is deleted from Products Table`})
    }
});
//..............................................................
//Q9-Retrieve the total quantity sold for each product
db.execute(`
SELECT PRODUCTS.ProductName, SUM(SALES.QuantitySold) AS TotalSold
FROM Products LEFT JOIN Sales  ON PRODUCTS.ProductID = SALES.ProductID
GROUP BY PRODUCTS.ProductName
`
,(error ,result)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q9_TotalSold_Products:result})
    }
})
//.....................................................................
//10
db.execute(`
SELECT ProductName, StockQuantity
FROM Products
ORDER BY StockQuantity DESC
LIMIT 1
`,(error ,result)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q10_Highest_Stock:result})
    }
})
//...............................................................
//Q11-Find suppliers with names starting with 'F'.
db.execute(`
SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'
`,(error ,result)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q11_Supplier_startWith_F:result})
    }
})
//......................................................
//Q12-Show all products that have never been sold.
db.execute(`
SELECT p.ProductName
FROM Products p
LEFT JOIN Sales s ON p.ProductID = s.ProductID
WHERE s.ProductID IS NULL
`,(error ,result)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q12_Products_never_sold:result})
    }
}
)
//.................................................
//Q13-Get all sales along with product name and sale date
db.execute(`
SELECT PRODUCTS.ProductName, SALES.SaleDate
FROM Sales INNER JOIN Products  ON SALES.ProductID = PRODUCTS.ProductID
`,(error ,result)=>{
    if(error){
        console.log(`Internal server error `,error)
    }
    else{
        console.log({Q13_ALL_products_with_its_SaleDate:result})
    }
})

app.listen(port, () => {
    console.log(`Server is running successfully on port::${port}`)
})
