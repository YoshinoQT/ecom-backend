import express from "express";
import cors from "cors";
import { connectDB } from "./db.js";
//import { handleChat } from "./chatbottest.js"; //chatbot

const app = express();
app.use(express.json());
app.use(cors());

// API product
app.get("/products", async (req, res) => {
  try {
    const pool = await connectDB();

    const result = await pool.request().query(`
      SELECT TOP 170 
        product_id,
        product_name,
        cat_id,
        specs_json,
        unit_price,
        brand,
        waraty_period,
        image_url
      FROM dbo.Product
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).send("Error fetching products");
  }
});

// API chat
app.post("/chat", async (req, res) => {
  try {
    const pool = await connectDB();
    const userMessage = req.body.message;

    const result = await handleChat(pool, userMessage);

    res.json({
      success: true,
      data: result
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Chatbot error");
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});