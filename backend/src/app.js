import express from "express";
import cors from "cors";
import categoriaRoutes from "./routes/categoriaRoutes.js";
import conteudoRoutes from "./routes/conteudoRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.send("API do Portfólio Acadêmico funcionando!");
});

app.use("/api/categorias", categoriaRoutes);
app.use("/api/conteudos", conteudoRoutes);
app.use("/api", usuarioRoutes);

export default app;
