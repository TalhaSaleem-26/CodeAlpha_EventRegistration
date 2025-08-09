import jwt from "jsonwebtoken"
import bcrypt from "bcrypt";
import Event from '../models/event.js';
import User from '../models/user.js';
import cookieParser from "cookie-parser";
import registration from "../models/registration.js";
import { error } from "console";


export const SignUp = async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).send("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { userid: newUser._id },
      process.env.Jwtkey,
      { algorithm: "HS256", expiresIn: "1h" }
    );
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
      maxAge: 3600000
    });

    res.redirect("/login");

  } catch (error) {
    next(error)
  }
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });

    if (!existingUser) {
      return res.status(400).send("User not found");
    }

    const isMatch = bcrypt.compare(password, existingUser.password);

    if (!isMatch) {
      return res.status(400).send("Incorrect password");
    }

    const token = jwt.sign(
      { userid: existingUser._id },
      process.env.Jwtkey,
      { algorithm: "HS256", expiresIn: "1h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
      maxAge: 3600000
    });


    res.redirect("/Events");
  } catch (error) {
    next(error);
  }
};

export const verifyToken = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.redirect("/login");
  }

  try {
    const decoded = jwt.verify(token, process.env.Jwtkey);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("Invalid Token:", err);
    next(error);
  }
};


export const eventspage = async (req, res, next) => {
  try {
    const token = req.cookies.token
    if (!token) return res.redirect("/");
    const Events = await Event.find();
    const userid = req.user.userid;
    const user = await User.findOne({ _id: userid });
    res.render("Events", { Events, user });
  } catch (error) {
    next(error)
  }


};



export const createEvents = async (req, res, next) => {
  try {

    const { title, description, location, date, maxAttendees } = req.body;

    await Event.create({
      title,
      description,
      location,
      date,
      maxAttendees,
      createdBy: req.user.userid,
    });

    return res.redirect("/Events");

  } catch (error) {
    console.error(error);


    if (!res.headersSent) {

      next(error);
    }
  }
};


export const ViewDetails = async (req, res, next) => {
  try {
    const { id } = req.params; // Event ID
    const event = await Event.findById(id).populate(`createdBy`);
    console.log(event);

    if (!event) {
      return res.status(404).send("Event not found");
    }

    res.render('EventDetails', { event });

  } catch (error) {
    next(error);
  }
};


export const Register = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userid;


    let Registration = await registration.findOne({ user: userId, event: id })
      .populate('user', 'name email')
      .populate('event', 'title date');

    if (!Registration) {
      Registration = await registration.create({ user: userId, event: id });
      Registration = await registration.findById(Registration._id)
        .populate('user', 'name email')
        .populate('event', 'title date');
    }

    res.render('RegistrationDetails', {
      user: Registration.user,
      event: Registration.event,
      registrationId: Registration._id,
      status: Registration.status
    });

  } catch (error) {
    next(error);
  }
};

export const clearcookie = (req, res) => {

  res.clearCookie('token');
  res.redirect("/home")


};


export const RegisteredEvent = async (req, res) => {
  const { id } = req.params;
  try {
    const Finded = await registration
      .find({ user: id })
      .populate("user")
      .populate("event");

    res.render("RegisteredEvent", { Finded });
  } catch (error) {
    console.log(error);
  }
};

export const CancelEvent = async (req, res, next) => {
  const { id } = req.params;

  try {
    const DeleteRegistration = await registration.findOneAndDelete({ _id: id });
    res.render("CancelSuccessfully")
  } catch (error) {
    next(error)
  }

};

export function errorHandler(err, req, res, next) {

  console.error(err.stack);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',

  });
}
