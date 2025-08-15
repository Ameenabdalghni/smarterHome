const express = require('express');
const expressAsyncHandler = require('express-async-handler');
const { getAllContacts, createContact } = require('./Contact.services');
const contactValidation = require('./contact.validation'); // Import the validation middleware

const {auth} = require('../middleware/auth');
const contactRoute = express.Router();

// Create a new contact
contactRoute.post(
  '/',
  contactValidation,
  expressAsyncHandler(createContact)
);

// Get all contacts
contactRoute.get(
  '/',
  auth,
  expressAsyncHandler(getAllContacts)
);

module.exports = contactRoute;