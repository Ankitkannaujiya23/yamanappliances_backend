import express from 'express';
import dotenv from 'dotenv';
import errorHandler from './middleware/error.middleware.js';
import contactRoutes from "./modules/contact/contact.routes.js";
import newsRoutes from './modules/newsLetter/news.routes.js'
import bookingRoutes from './modules/booking/booking.routes.js'
import consumerServicesRoutes from './modules/consumerServices/consumerServices.routes.js';
import brandRaftarRoutes from './brandRaftar/br_routes.js';
import cors from 'cors';
import logger from './utils/logger.js';

dotenv.config();

const PORT = process.env.PORT || 5001;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.get("/", (req, res) => {
    return res.send({ status: 200, message: "Welcome to Yaman Appliances API" });
});
app.use("/api/contact", contactRoutes);
app.use("/api/newsletter", newsRoutes);
app.use("/api/booking", bookingRoutes);
app.use("/api/consumerservices", consumerServicesRoutes);


app.use("/api/brandRaftar", brandRaftarRoutes);

app.use(errorHandler);
app.listen(PORT, () => {
    logger.info("server.started", { port: PORT });
})
