
import { DataTypes } from "sequelize";
import { conn } from "../config/conn.js";

const Usuario = conn.define("Usuario", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },

  senha: {
    type: DataTypes.STRING(255),
    allowNull: false
  }
}, {
  timestamps: false
});

export default Usuario;
