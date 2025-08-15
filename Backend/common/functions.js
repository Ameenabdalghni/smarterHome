const { v4: uuidv4 } = require('uuid');
const path = require('path');
const Res = require('../utils/response'); // Import the Res class
const multer = require('multer');
const AWS = require('aws-sdk');
const nodemailer = require('nodemailer');
const s3 = new AWS.S3();

// Configure multer storage
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Limit file size to 5MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  },
}).single('file'); // Expect a single file with the field name 'image'

// Function to upload file to S3
async function s3UploadFile(fileKey, data, mimetype) {
  return await s3.upload({
    Bucket: process.env.FILES_BUCKET_NAME,
    Key: `test/${fileKey}`, // Include the folder name 'test'
    Body: data,
    ContentType: mimetype,
  }).promise();
}

// Function to delete file from S3
async function s3DeleteFile(fileUrl) {
  return await s3.deleteObject({
    Bucket: process.env.FILES_BUCKET_NAME,
    Key: fileUrl?.replace(process.env.FILES_URL + "/", ""),
  }).promise();
}

// Middleware to handle file upload from req and send response via res
async function handleFileUpload(req, res, next) {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json(Res.error('File upload failed', [], [err.message]));
    }

    if (!req.file) {
      return res.status(400).json(Res.error('No file uploaded'));
    }

    try {
      const fileContent = req.file.buffer;
      const fileName = `${uuidv4()}${path.extname(req.file.originalname)}`;

      const data = await s3UploadFile(fileName, fileContent, req.file.mimetype);

      req.file.location = data.Location; // Add the file URL to the request object
      next();
    } catch (error) {
      console.error('Error uploading file to S3:', error);
      return res.status(500).json(Res.error('Error uploading file to S3', [], [error.message]));
    }
  });
}

// Email service using nodemailer and Gmail
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER, // Set in your .env
    pass: process.env.GMAIL_PASSWORD, // App password, set in your .env
  },
});

async function sendEmail(to, subject, text) {
  const mailOptions = {
    from: `"Smarter Home" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    text,
  };
  return await transporter.sendMail(mailOptions);
}

module.exports = {
  s3UploadFile,
  s3DeleteFile,
  handleFileUpload,
  sendEmail,
};