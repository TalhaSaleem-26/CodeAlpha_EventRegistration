import express from "express";
import session from "express-session";
import cookieParser from 'cookie-parser';
import { errorHandler } from "./controllers/controllers.js";

import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import DBConnection from "./config/db.js";
import routes from "./routers/routes.js"
dotenv.config();
DBConnection();


const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true })); // use for Form 
app.use(express.json()); //for the Json

app.use(cookieParser());



app.use("/", routes);

app.use(errorHandler);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
