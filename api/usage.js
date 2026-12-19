import data from "../service-usage.json" with { type: "json" };
import { clean } from "../analytics.js";
const rows = clean(data);
export default function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(rows));
}
