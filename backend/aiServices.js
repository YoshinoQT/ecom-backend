import fetch from "node-fetch";

export async function getAIRecommend(keyword) {
  try {
    const res = await fetch(
      `http://localhost:8000/recommend?name=${encodeURIComponent(keyword)}`
    );

    const data = await res.json();
    return data.data || [];
  } catch (err) {
    console.error("AI error:", err);
    return [];
  }
}