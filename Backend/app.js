const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const multer = require('multer');
const Res = require('./utils/response');
require('dotenv').config(); 
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Multer setup
const upload = multer({ dest: 'uploads/' }); // Configure multer to save files to the 'uploads' directory

const DEVurl = `mongodb+srv://${process.env.DB_User}:${process.env.DB_PASSWORD}@smarterhome.h4irs32.mongodb.net/${process.env.DB_NAME}?retryWrites=true&w=majority&appName=smarterHome`


mongoose.connect(DEVurl)
.then(() => {
    console.log('Connected to MongoDB Atlas' , process.env.DB_NAME);
  }).catch((err) => {
    console.error('Error connecting to MongoDB Atlas:', err);
  });

app.use(cors());

app.get('/health', (req, res, next) => {
  res.locals.now = new Date(new Date().toISOString());
  res.send({
      "status": 200,
      "isoDate": new Date().toISOString(),
      "getTimezoneOffset": new Date().getTimezoneOffset(),
      "res_locals_platform": res?.locals?.platform,
      "timezone": req?.headers?.timezone,
      "version": require('./package.json').version
  })
});



// Routes
const authRoute = require('./Auth/auth.route');
app.use('/admin/auth', authRoute);

const userRoute = require('./User/user.route');
app.use('/user', userRoute); 

const houseRoute = require('./House/house.route');
app.use('/house', houseRoute);

const roomRoute = require('./Room/room.route');
app.use('/room', roomRoute);

const deviceRoute = require('./Device/device.route');
app.use('/device', deviceRoute);

const contactRoute = require('./Contact/Contact.route');
app.use('/contact', contactRoute);

const homeRoute = require('./Home/home.route');
app.use('/home', homeRoute);

const notificationRoute = require('./Notification/notification.routes');
app.use('/notification', notificationRoute);
app.use( async (req, res, next) => {
 
  return res.status(404).json(Res.error('Route not found'));

});

require('./jobs/dailyHouseArchiveJob');
require('./jobs/scheduleDevices');


app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});