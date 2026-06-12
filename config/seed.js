// config/seed.js
// Populates the products table with the ARCE catalog.
// Run with: npm run seed

const db = require('./db');

const products = [
  {name:"Linen Overshirt",category:"Clothing",tag:"New",price:185,original_price:null,
   description:"Washed Italian linen in a relaxed boxy cut. Drop shoulders, single chest pocket, mother-of-pearl buttons. A piece that only gets better with wear.",
   image_url:"https://images.unsplash.com/photo-1594938298603-c8148c4b4357?w=800&q=80",
   sizes:JSON.stringify(["XS","S","M","L","XL"]),rating_count:38},
  {name:"Merino Turtleneck",category:"Clothing",tag:"New",price:145,original_price:null,
   description:"Extra-fine 18.5 micron Merino wool. Fits close without being tight. Ribbed cuffs and hem. Machine washable.",
   image_url:"https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=800&q=80",
   sizes:JSON.stringify(["XS","S","M","L","XL","XXL"]),rating_count:62},
  {name:"Wide-Leg Trousers",category:"Clothing",tag:null,price:220,original_price:null,
   description:"Cut from Japanese wool-blend crepe. High waist with invisible side zip, wide leg, unfinished hem. The trouser you reach for constantly.",
   image_url:"https://images.unsplash.com/photo-1548234979-1ef0dde851a3?w=800&q=80",
   sizes:JSON.stringify(["24","26","28","30","32"]),rating_count:29},
  {name:"Minimal Leather Tote",category:"Accessories",tag:"New",price:395,original_price:null,
   description:"Vegetable-tanned full-grain leather from a third-generation tannery in Tuscany. Will develop a rich patina over years of use. Fits a 13-inch laptop.",
   image_url:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
   sizes:null,rating_count:54},
  {name:"Wool Bucket Hat",category:"Accessories",tag:null,price:89,original_price:null,
   description:"Double-faced Loro Piana wool fabric. Structured brim, grosgrain sweatband, small brass ARCE pin at crown. One size fits most.",
   image_url:"https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=800&q=80",
   sizes:JSON.stringify(["One Size"]),rating_count:19},
  {name:"Ceramic Pour-Over Set",category:"Home",tag:"New",price:110,original_price:null,
   description:"Hand-thrown stoneware dripper and server set, fired in a wood kiln in Kyoto. Each piece is unique. Holds 600ml.",
   image_url:"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
   sizes:null,rating_count:87},
  {name:"Linen Duvet Cover",category:"Home",tag:null,price:265,original_price:310,
   description:"Stonewashed French linen, 175 GSM. Gets softer with every wash. Hidden button closure, internal ties. Available in natural flax.",
   image_url:"https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
   sizes:JSON.stringify(["Single","Double","King"]),rating_count:44},
  {name:"Silk Scarf",category:"Accessories",tag:"Sale",price:95,original_price:145,
   description:"90x90cm twill silk, screen printed by hand in Lyon. Rolled edges, our signature brushstroke print in tonal ivory and brass.",
   image_url:"https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&q=80",
   sizes:null,rating_count:31},
  {name:"Canvas Sneakers",category:"Clothing",tag:null,price:165,original_price:null,
   description:"Unbleached cotton canvas upper, natural rubber vulcanised sole. Minimal, no branding. The kind of shoe that goes with everything.",
   image_url:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
   sizes:JSON.stringify(["36","37","38","39","40","41","42","43","44"]),rating_count:73},
  {name:"Beeswax Candle Set",category:"Home",tag:null,price:58,original_price:null,
   description:"Set of three hand-poured beeswax tapers. Burns clean for 8+ hours each. Natural honey scent, no synthetic fragrances. Cork base included.",
   image_url:"https://images.unsplash.com/photo-1601622443467-cc57b0e69e0b?w=800&q=80",
   sizes:null,rating_count:66},
  {name:"Oxford Shirt",category:"Clothing",tag:"Sale",price:120,original_price:165,
   description:"Classic Oxford weave cotton, slightly oversized, pre-washed for instant softness. Barrel cuffs, single chest pocket, curved hem.",
   image_url:"https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80",
   sizes:JSON.stringify(["XS","S","M","L","XL"]),rating_count:58},
  {name:"Walnut Watch Box",category:"Home",tag:null,price:195,original_price:null,
   description:"Solid walnut with velvet-lined interior. Six watch cushions, glass lid, brass hinge. An heirloom piece for your daily tools.",
   image_url:"https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&q=80",
   sizes:null,rating_count:22},
];

const existing = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
if (existing > 0) {
  console.log(`Products table already has ${existing} rows. Skipping seed.`);
  console.log('To re-seed from scratch, delete arce.db and run again.');
  process.exit(0);
}

const insert = db.prepare(`
  INSERT INTO products (name, category, tag, price, original_price, description, image_url, sizes, rating_count)
  VALUES (@name, @category, @tag, @price, @original_price, @description, @image_url, @sizes, @rating_count)
`);

const insertMany = db.transaction((rows) => {
  for (const row of rows) insert.run(row);
});

insertMany(products);
console.log(`Seeded ${products.length} products into arce.db`);
