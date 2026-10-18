import { DataTypes } from "sequelize";
import { conn } from "../config/conn.js";

const Categoria = conn.define("Categoria", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  nome: {
    type: DataTypes.STRING(100),
    allowNull: false
  },

  categoria_pai_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  timestamps: false
});

export default Categoria;
