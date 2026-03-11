import axios from "axios";
import { toHTML } from "@portabletext/to-html";

export default async function handler(req, res) {
  const { slug } = req.query;

  if (!slug) {
    return res.status(400).json({ error: "Missing slug" });
  }

  const query = `*[_type == "guide" && slug.current == "${slug}"][0]{
    title,
    body
  }`;

  const encodedQuery = encodeURIComponent(query);
  const url = `https://gynp4xxg.api.sanity.io/v2023-08-01/data/query/production?query=${encodedQuery}`;

  try {
    const response = await axios.get(url);
    const guide = response.data.result;

    if (!guide || !guide.body || guide.body.length === 0) {
      return res.status(404).json({ error: "Guide not found or body is empty" });
    }

    const html = toHTML(guide.body);

    return res.status(200).json({
      title: guide.title,
      html
    });
  } catch (error) {
    console.error("Error fetching guide:", error?.response?.data || error.message);
    return res.status(500).json({ error: "Failed to fetch guide" });
  }
}