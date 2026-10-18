import express from "express";
import cors from "cors";
import categoriaRoutes from "./routes/categoriaRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API do Portfólio Acadêmico funcionando!");
});

app.use("/api/categorias", categoriaRoutes);

export default app;
