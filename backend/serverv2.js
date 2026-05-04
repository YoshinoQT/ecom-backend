import express from "express";
import cors from "cors";
import { connectDB } from "./db.js";
//import { handleChat } from "./chatbot.js"; //chatbot
import { getAIRecommend } from "./services/aiService.js";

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
  const userMessage = req.body.message;

  if (!userMessage || !userMessage.trim()) {
    return res.status(400).json({ reply: "Tin nhắn không hợp lệ" });
  }
// chạy thuật toán
  try {
    const products = await getAIRecommend(userMessage);

    if (products.length > 0) {
      return res.json({
        reply: `Gợi ý sản phẩm cho "${userMessage}"`,
        products
      });
    }

    // fallback cho thuật toán
    return res.json({
      reply: "Không tìm thấy sản phẩm phù hợp"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: "Chatbot error" });
  }
});

app.listen(5000, () => {
  console.log("Server running at http://localhost:5000");
});