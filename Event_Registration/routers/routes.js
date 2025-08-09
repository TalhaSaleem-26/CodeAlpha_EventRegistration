import express from 'express';
import Event from '../models/event.js';
import cookieParser from 'cookie-parser';
import User from '../models/user.js';
import { SignUp, login } from '../controllers/controllers.js';
import { verifyToken } from '../controllers/controllers.js';
import { eventspage } from '../controllers/controllers.js';
import { createEvents, ViewDetails, Register, clearcookie, RegisteredEvent, CancelEvent } from '../controllers/controllers.js';


const router = express.Router();

router.get("/logout", clearcookie);


router.get('/', async (req, res, next) => {
    try {

        res.render("home");
    } catch (error) {
        next(error);
    }
});
router.get("/home", (req, res) => {
    res.render("home");
})

router.get("/signup", (req, res) => {
    res.render("signup")
})

router.post("/signup", SignUp);


router.get("/login", (req, res) => {
    res.render("login");
});

router.post("/login", login);

router.post("/Events/create", verifyToken, createEvents)

router.get("/Events", verifyToken, eventspage);

router.get("/Events/:id", verifyToken, ViewDetails);

router.get("/Events/Registration/:id", verifyToken, Register);

router.get("/CancelEvent/:id", verifyToken, CancelEvent);

router.get("/RegisteredEvent/:id", verifyToken, RegisteredEvent);

export default router;
