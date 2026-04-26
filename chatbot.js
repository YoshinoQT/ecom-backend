import fetch from "node-fetch";
import sql from "mssql";

export async function handleChat(pool, userMessage) {
  const keywordPrompt = `
Trích xuất từ khóa sản phẩm từ câu sau:
"${userMessage}"
Chỉ trả về 1 từ
`;

  const keywordRes = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      model: "llama3",
      prompt: keywordPrompt,
      stream: false
    })
  });

  const keywordData = await keywordRes.json();

  let keyword = keywordData?.response?.trim() || "";

  //query DB
  const request = pool.request();
  request.input("keyword", sql.NVarChar, keyword);

  let result = await request.query(`
    SELECT TOP 5
      product_id,
      product_name,
      unit_price,
      brand,
      waraty_period,
      image_url
    FROM dbo.Product
    WHERE product_name LIKE '%' + @keyword + '%'
  `);

  if (result.recordset.length === 0) {
    result = await pool.request().query(`
      SELECT TOP 5
        product_id,
        product_name,
        unit_price,
        brand,
        waraty_period,
        image_url
      FROM dbo.Product
    `);
  }

  //format
  const productList = result.recordset.map(p => `
Tên: ${p.product_name}
Giá: ${p.unit_price}
Thương hiệu: ${p.brand}
  `).join("\n---\n");

  //AI trả lời
  const prompt = `
Bạn là chatbot tư vấn bán hàng.
Chỉ trả lời bằng tiếng Việt.

${productList}

Khách hỏi: ${userMessage}

- Yêu cầu: 
- Sử dụng tiếng Việt, gợi ý 5 sản phẩm phù hợp.
- Giải thích ngắn gọn cho từng sản phẩm
- Câu trả lời không được có câu hỏi nằm trong đó
- Nếu bạn trả lời bằng tiếng Anh, hãy tự động dịch sang tiếng Việt trước khi trả lời

`;

  const resAI = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      model: "llama3",
      prompt,
      stream: false
    })
  });

  const data = await resAI.json();

  return {
    keyword,
    reply: data.response || "Không có phản hồi",
    products: result.recordset
  };
}