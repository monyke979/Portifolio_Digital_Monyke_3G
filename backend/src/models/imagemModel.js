import { DataTypes } from "sequelize";
import { conn } from "../config/conn.js";

const Imagem = conn.define("Imagem", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  caminho: {
    type: DataTypes.STRING(255),
    allowNull: false
  },

  conteudo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  timestamps: false
});

export default Imagem;
