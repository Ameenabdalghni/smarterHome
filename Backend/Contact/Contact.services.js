const Contact = require('./Contact.model');
const Res = require('../utils/response'); // Import the Res class

// Get all contacts
const getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find();

    let totalcount=contacts.length;


    return res.status(200).json(Res.success("Contacts retrieved successfully", 
      {
        contacts,
        totalcount,
      }

    ));
  } catch (error) {
    console.error('Error retrieving contacts:', error);
    return res.status(500).json(Res.error("Internal server error"));
  }
};

// Create a new contact
const createContact = async (req, res) => {
  try {
    const { name, email, phone , message} = req.body;

    // Create a new contact object
    const newContact = new Contact({
      name,
      email,
      phone,
      message,
    });
    await newContact.save();

    return res.status(201).json(Res.success("Contact created successfully", newContact));
  } catch (error) {
    console.error('Error creating contact:', error);
    return res.status(500).json(Res.error("Internal server error"));
  }
};

module.exports = {
  getAllContacts,
  createContact,
};