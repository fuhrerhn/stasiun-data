// Toko buatan dengan bentuk tabel seperti Olist (toko online Brasil).
// Datanya sengaja kecil supaya hasil query bisa diperiksa dengan mata.
export const STORE_SCHEMA = `
CREATE TABLE customers (customer_id TEXT PRIMARY KEY, city TEXT, state TEXT);
INSERT INTO customers VALUES
('C1','Sao Paulo','SP'),('C2','Campinas','SP'),('C3','Rio de Janeiro','RJ'),('C4','Niteroi','RJ'),
('C5','Belo Horizonte','MG'),('C6','Curitiba','PR'),('C7','Santos','SP'),('C8','Salvador','BA');

CREATE TABLE products (product_id TEXT PRIMARY KEY, category TEXT);
INSERT INTO products VALUES
('P1','health_beauty'),('P2','health_beauty'),('P3','watches_gifts'),('P4','bed_bath_table'),
('P5','bed_bath_table'),('P6','toys'),('P7','auto');

CREATE TABLE orders (order_id TEXT PRIMARY KEY, customer_id TEXT, status TEXT, purchase_date DATE, delivered_date DATE, estimated_date DATE);
INSERT INTO orders VALUES
('O01','C1','delivered','2018-01-05','2018-01-12','2018-01-20'),('O02','C2','delivered','2018-01-09','2018-01-25','2018-01-22'),
('O03','C3','delivered','2018-01-15','2018-01-28','2018-02-02'),('O04','C1','delivered','2018-02-02','2018-02-08','2018-02-16'),
('O05','C4','canceled','2018-02-06',NULL,'2018-02-25'),('O06','C5','delivered','2018-02-11','2018-03-06','2018-02-28'),
('O07','C6','delivered','2018-02-20','2018-03-01','2018-03-10'),('O08','C2','delivered','2018-03-01','2018-03-09','2018-03-15'),
('O09','C3','shipped','2018-03-04',NULL,'2018-03-22'),('O10','C1','delivered','2018-03-10','2018-03-28','2018-03-24'),
('O11','C7','delivered','2018-03-12','2018-03-17','2018-03-27'),('O12','C5','delivered','2018-03-20','2018-03-30','2018-04-05'),
('O13','C7','processing','2018-03-28',NULL,'2018-04-12'),('O14','C3','delivered','2018-03-29','2018-04-06','2018-04-14');

CREATE TABLE order_items (order_id TEXT, item_no INTEGER, product_id TEXT, price NUMERIC(10,2), freight NUMERIC(10,2));
INSERT INTO order_items VALUES
('O01',1,'P1',120,15),('O01',2,'P2',45,10),('O02',1,'P3',310,20),('O03',1,'P4',89.9,18),('O04',1,'P1',120,15),
('O05',1,'P6',60,12),('O06',1,'P3',310,25),('O06',2,'P5',75,15),('O07',1,'P4',89.9,22),('O08',1,'P2',45,10),
('O08',2,'P2',45,10),('O08',3,'P6',60,12),('O09',1,'P5',75,18),('O10',1,'P1',120,15),('O11',1,'P4',89.9,9),
('O12',1,'P6',60,14),('O12',2,'P2',45,10),('O14',1,'P3',310,30);

CREATE TABLE payments (order_id TEXT, seq INTEGER, type TEXT, value NUMERIC(10,2));
INSERT INTO payments VALUES
('O01',1,'credit_card',190),('O02',1,'credit_card',200),('O02',2,'voucher',130),('O03',1,'boleto',107.9),
('O04',1,'credit_card',135),('O05',1,'boleto',72),('O06',1,'credit_card',425),('O07',1,'credit_card',60),
('O07',2,'voucher',51.9),('O08',1,'credit_card',182),('O09',1,'boleto',93),('O10',1,'credit_card',135),
('O11',1,'boleto',98.9),('O12',1,'credit_card',125),('O13',1,'boleto',50),('O14',1,'credit_card',340);

CREATE TABLE reviews (order_id TEXT, score INTEGER);
INSERT INTO reviews VALUES
('O01',5),('O02',2),('O03',4),('O04',5),('O05',1),('O06',1),('O07',4),('O08',5),('O10',2),('O11',5),('O12',4),('O14',3);

CREATE TABLE transfers (tx_id TEXT PRIMARY KEY, sender TEXT, receiver TEXT, type TEXT, amount INTEGER, balance_before INTEGER, tx_time TIMESTAMP, is_fraud INTEGER);
INSERT INTO transfers VALUES
('T01','A1','M1','PAYMENT',50000,900000,'2018-03-01 08:00',0),('T02','A2','B1','TRANSFER',400000,2500000,'2018-03-01 09:10',0),
('T03','A1','B2','TRANSFER',850000,850000,'2018-03-01 23:40',1),('T04','A4','B2','CASH_OUT',700000,700000,'2018-03-02 01:15',1),
('T05','A3','M2','PAYMENT',120000,600000,'2018-03-02 10:00',0),('T06','A2','M1','PAYMENT',75000,2100000,'2018-03-02 12:30',0),
('T07','A5','B3','TRANSFER',300000,5000000,'2018-03-02 13:00',0),('T08','A5','B3','TRANSFER',300000,4700000,'2018-03-02 13:20',0),
('T09','A5','B4','TRANSFER',250000,4400000,'2018-03-02 13:45',0),('T10','A6','B2','TRANSFER',1200000,1500000,'2018-03-03 02:05',1),
('T11','A3','B1','TRANSFER',480000,480000,'2018-03-03 09:00',0),('T12','A2','M2','PAYMENT',60000,2025000,'2018-03-03 15:00',0),
('T13','A4','M1','PAYMENT',40000,300000,'2018-03-04 11:00',0),('T14','A6','M2','PAYMENT',90000,300000,'2018-03-04 16:30',0),
('T15','A7','B5','CASH_OUT',950000,950000,'2018-03-05 03:30',1),('T16','A1','B1','TRANSFER',200000,1000000,'2018-03-05 08:45',0);

CREATE TABLE app_events (user_id TEXT, event TEXT, event_time TIMESTAMP);
INSERT INTO app_events VALUES
('U1','open','2018-03-01 08:00'),('U1','cart','2018-03-01 08:05'),('U1','pay','2018-03-01 08:09'),('U1','open','2018-03-08 19:00'),
('U2','open','2018-03-01 09:00'),('U2','cart','2018-03-01 09:20'),('U3','open','2018-03-01 10:00'),
('U4','open','2018-03-02 11:00'),('U4','cart','2018-03-02 11:04'),('U4','pay','2018-03-02 11:30'),('U4','open','2018-03-09 12:00'),('U4','cart','2018-03-09 12:10'),
('U5','open','2018-03-02 20:00'),('U6','open','2018-03-03 07:00'),('U6','cart','2018-03-03 07:02'),('U6','pay','2018-03-03 07:05');

CREATE TABLE experiment (user_id TEXT, variant TEXT, paid INTEGER, amount INTEGER);
INSERT INTO experiment VALUES
('E01','A',1,100),('E02','A',0,0),('E03','A',0,0),('E04','A',1,140),('E05','A',0,0),('E06','A',0,0),('E07','A',0,0),('E08','A',0,0),
('E09','B',1,90),('E10','B',1,110),('E11','B',0,0),('E12','B',0,0),('E13','B',1,80),('E14','B',0,0),('E15','B',1,120),('E16','B',0,0);
`;

export const TABLES = {
  customers: ['customer_id', 'city', 'state'],
  orders: ['order_id', 'customer_id', 'status', 'purchase_date', 'delivered_date', 'estimated_date'],
  order_items: ['order_id', 'item_no', 'product_id', 'price', 'freight'],
  products: ['product_id', 'category'],
  payments: ['order_id', 'seq', 'type', 'value'],
  reviews: ['order_id', 'score'],
  transfers: ['tx_id', 'sender', 'receiver', 'type', 'amount', 'balance_before', 'tx_time', 'is_fraud'],
  app_events: ['user_id', 'event', 'event_time'],
  experiment: ['user_id', 'variant', 'paid', 'amount'],
};
