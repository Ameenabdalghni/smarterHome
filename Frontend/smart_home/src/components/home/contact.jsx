import React, { useState } from 'react'
import { PulseLoader } from 'react-spinners'
import { notify, Success } from '../tmp/error'
import contact from '@/controllers/contact'

const ContactUs = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')

  const [uploading, setLoading] = useState(false)

  // new
  const handleSubmit = async (e) => {
    if (!name) {
      notify('Please enter your name')
      return
    }
    if (!email) {
      notify('Please enter your email')
      return
    }
    if (!phone) {
      notify('Please enter your phone number')
      return
    }
    if (!message) {
      notify('Please enter your message')
      return
    }
    const data = {
      name,
      email,
      phone,
      message
    }
    setLoading(true)
    const response = await contact.new(data)
    if (response && response.success) {
      Success('Message sent successfully')
      setName('')
      setEmail('')
      setPhone('')
      setMessage('')
      setLoading(false)
    } else {
      notify('Failed to send message')
      setLoading(false)
    }
  }

  return (
    <div className='section contact' name="contact">
      <div className="container">
        <div className="title">
          <h2>Contact Us</h2>
          <p>Reach out to us for any inquiries or support.</p>
        </div>
        <div className="secBody">
          <div className="row justify-content-center align-items-center">
            <div className="col-md-4">
              <div className="inputBox mt-0">
                <label>Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />
              </div>
              <div className="row">
                <div className="col-md-6">
                  <div className="inputBox">
                    <label>Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="inputBox">
                    <label>Phone</label>
                    <input type="number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Enter your phone number" />
                  </div>
                </div>
              </div>
              <div className="inputBox">
                <label>Message</label>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Enter your message"></textarea>
              </div>
              <div className="buttons">
                <button className='bttn bttn_primary' onClick={handleSubmit} disabled={uploading}>
                  {uploading ? <PulseLoader color={"#fff"} size={4} /> : null}
                  Submit
                </button>
              </div>
            </div>
            <div className="col-md-4">
              <div className="imgView">
                <img src="/images/icons/contact.png" alt="Contact Us" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactUs