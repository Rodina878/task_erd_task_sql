const mysql = require("mysql2");

// Database Connection 
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "123456"
});

db.connect((err) => {
    if (err) {
        console.log("Connection Failed:", err.message);
        return;
    }

    console.log("Connected Successfully");

    db.query(`CREATE DATABASE IF NOT EXISTS rodina_store`, (err) => {
        if (err) console.log(err.message);
        
        db.query(`USE rodina_store`, (err) => {
            if (err) console.log(err.message);


            // 1- Create Tables
            db.query(`
            CREATE TABLE IF NOT EXISTS Suppliers(
                SupplierID INT AUTO_INCREMENT PRIMARY KEY,
                SupplierName VARCHAR(100),
                ContactNumber VARCHAR(20)
            )
            `);

            db.query(`
            CREATE TABLE IF NOT EXISTS Products(
                ProductID INT AUTO_INCREMENT PRIMARY KEY,
                ProductName VARCHAR(100),
                Price DECIMAL(10,2),
                StockQuantity INT,
                SupplierID INT,
                FOREIGN KEY (SupplierID)
                REFERENCES Suppliers(SupplierID)
            )
            `);

            db.query(`
            CREATE TABLE IF NOT EXISTS Sales(
                SaleID INT AUTO_INCREMENT PRIMARY KEY,
                ProductID INT,
                QuantitySold INT,
                SaleDate DATE,
                FOREIGN KEY (ProductID)
                REFERENCES Products(ProductID)
            )
            `);

            console.log("Tables Created");

            // 2- Add Category Column
            db.query(`
            ALTER TABLE Products
            ADD Category VARCHAR(100)
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("Category Added");
            });

            // 3- Remove Category Column
            db.query(`
            ALTER TABLE Products
            DROP COLUMN Category
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("Category Removed");
            });

            // 4- Change ContactNumber Data Type
            db.query(`
            ALTER TABLE Suppliers
            MODIFY ContactNumber VARCHAR(15)
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("ContactNumber Updated");
            });

            // 5- ProductName NOT NULL
            db.query(`
            ALTER TABLE Products
            MODIFY ProductName VARCHAR(100) NOT NULL
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("NOT NULL Added");
            });

            // 6- Insert Supplier
            db.query(`
            INSERT INTO Suppliers(SupplierName, ContactNumber)
            VALUES ('FreshFoods','01001234567')
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("Supplier Added");
            });

            // 6- Insert Products
            db.query(`
            INSERT INTO Products
            (ProductName, Price, StockQuantity, SupplierID)
            VALUES
            ('Milk',15,50,1),
            ('Bread',10,30,1),
            ('Eggs',20,40,1)
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("Products Added");
            });

            // 6-c Insert Sale
            db.query(`
            INSERT INTO Sales(ProductID, QuantitySold, SaleDate)
            VALUES (1,2,'2025-05-20')
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("Sale Added");
            });

            // 7- Update Bread Price
            db.query(`
            UPDATE Products
            SET Price = 25
            WHERE ProductName='Bread'
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("Bread Updated");
            });

            // 8- Delete Eggs
            db.query(`
            DELETE FROM Products
            WHERE ProductName='Eggs'
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("Eggs Deleted");
            });

            // 9- Total Quantity Sold For Each Product
            db.query(`
            SELECT
            P.ProductName,
            IFNULL(SUM(S.QuantitySold),0) AS TotalSold
            FROM Products P
            LEFT JOIN Sales S
            ON P.ProductID = S.ProductID
            GROUP BY P.ProductName
            `, (err, result) => {
                if (err) console.log(err.message);
                else {
                    console.log("Total Quantity Sold:");
                    console.table(result);
                }
            });

            // 10- Product With Highest Stock
            db.query(`
            SELECT ProductName, StockQuantity
            FROM Products
            ORDER BY StockQuantity DESC
            LIMIT 1
            `, (err, result) => {
                if (err) console.log(err.message);
                else {
                    console.log("Highest Stock Product:");
                    console.table(result);
                }
            });

            // 11- Suppliers Starting With F
            db.query(`
            SELECT *
            FROM Suppliers
            WHERE SupplierName LIKE 'F%'
            `, (err, result) => {
                if (err) console.log(err.message);
                else {
                    console.log("Suppliers Starting With F:");
                    console.table(result);
                }
            });

            // 12- Products Never Sold
            db.query(`
            SELECT ProductName
            FROM Products
            WHERE ProductID NOT IN
            (
                SELECT ProductID
                FROM Sales
            )
            `, (err, result) => {
                if (err) console.log(err.message);
                else {
                    console.log("Products Never Sold:");
                    console.table(result);
                }
            });

            // 13- Sales With Product Name
            db.query(`
            SELECT
            P.ProductName,
            S.QuantitySold,
            S.SaleDate
            FROM Sales S
            JOIN Products P
            ON P.ProductID = S.ProductID
            `, (err, result) => {
                if (err) console.log(err.message);
                else {
                    console.log("Sales Report:");
                    console.table(result);
                }
            });

            // 14- Create store_manager User
            db.query(`
            CREATE USER IF NOT EXISTS
            'store_manager'@'localhost'
            IDENTIFIED BY 'rodina123'
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("store_manager Created");
            });

            db.query(`
            GRANT SELECT, INSERT, UPDATE
            ON rodina_store.*
            TO 'store_manager'@'localhost'
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("Permissions Granted");
            });

            // 15- Revoke UPDATE Permission
            db.query(`
            REVOKE UPDATE
            ON rodina_store.*
            FROM 'store_manager'@'localhost'
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("UPDATE Revoked");
            });

            // 16- Grant DELETE On Sales Table
            db.query(`
            GRANT DELETE
            ON rodina_store.Sales
            TO 'store_manager'@'localhost'
            `, (err) => {
                if (err) console.log(err.message);
                else console.log("DELETE Granted On Sales");
            });

        }); 
    });
});