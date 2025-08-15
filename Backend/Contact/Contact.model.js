const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
    'name': {
        type: mongoose.Schema.Types.String,
        required: [true, 'required'],
        unique: false,
    },
    'email': {
        type: mongoose.Schema.Types.String,
        required: [true, 'required'],
        unique: false,
    },
   
    'phone': {
        type: mongoose.Schema.Types.String,
        required: [true, 'required'],
        unique: false,
    },
    'message':{ 
        type: mongoose.Schema.Types.String,
        required: [true, 'required'],
        unique: false,
    }
}, {
    timestamps: true,
});

const Contact = mongoose.model('contact', contactSchema);
module.exports = Contact;