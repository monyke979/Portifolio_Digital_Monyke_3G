
import { DataTypes } from "sequelize";
import { conn } from "../config/conn.js";

const Conteudo = conn.define("Conteudo", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  titulo: {
    type: DataTypes.STRING(150),
    allowNull: false
  },

  descricao: {
    type: DataTypes.TEXT,
    allowNull: false
  },

  categoria_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  timestamps: false
});

export default Conteudo;
