import React, { useEffect, useState } from 'react';
import { notify } from '@/config/error';
import { success } from '@/config/success';
import { useRouter } from 'next/router';
import Uploading from '../tmp/uploading';
import PageHead from '../tmp/pageHead';
import { useTranslation } from 'next-i18next';
import users from '@/controllers/users';


const NewProjectPage = ({ user }) => {
  const { t } = useTranslation('home');

  const router = useRouter();
  const [uploading, setUploading] = useState(false);

  const [first_name, setFirst_name] = useState('');
  const [last_name, setLast_name] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');



  const handleSave = () => {
    let err = [];
    if (!first_name) {
      err.push('First name is required');
    }
    if (!last_name) {
      err.push('Last name is required');
    }
    if (!email) {
      err.push('Email is required');
    }
    if (!phone) {
      err.push('Phone is required');
    }

    if (err.length > 0) {
      notify(err[0]);
    } else {
      handleSubmit();
    }
  };


  const handleSubmit = async () => {
    setUploading(true);
    let data = {
      first_name,
      last_name,
      email,
      phone,
    }

    if (password) {
      data.password = password;
    }

    let response;

    if (user) {
      response = await users.edit(user._id, data);
    } else {
      response = await users.new(data);
    }
    setUploading(false);

    if (response && response.success === true) {
      let msg = user ? 'User updated successfully' : 'User created successfully';
      success(msg);
      setTimeout(() => {
        router.push('/users');
      }, 1000);
    } else {
      notify("There is an error");
    }

  };

  useEffect(() => {
    if (user) {
      setFirst_name(user.first_name);
      setLast_name(user.last_name);
      setEmail(user.email);
      setPhone(user.phone);
    }
  }, [user]);

  return (
    <div className='categories'>
      <PageHead parent="Users" parentHref="/users" pageName={user ? 'Edit User' : 'New User'} />
      <div className="container">
        {uploading &&
          <Uploading />
        }
        <div className="card mt-3">
          <div className="card-body">
            <div className="row">
              <div className="col-md-4">
                <div className="inputBox">
                  <label>First Name</label>
                  <input value={first_name} onChange={(e) => setFirst_name(e.target.value)} type="text" className='form-control' placeholder="First Name" />
                </div>
              </div>
              <div className="col-md-4">
                <div className="inputBox">
                  <label>Last Name</label>
                  <input value={last_name} onChange={(e) => setLast_name(e.target.value)} type="text" className='form-control' placeholder="Last Name" />
                </div>
              </div>
              <div className="col-md-4">
                <div className="inputBox">
                  <label>Email</label>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="text" className='form-control' placeholder="Email" />
                </div>
              </div>
              <div className="col-md-4">
                <div className="inputBox">
                  <label>Phone</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} type="text" className='form-control' placeholder="Phone" />
                </div>
              </div>
              <div className="col-md-4">
                <div className="inputBox">
                  <label>Password</label>
                  <input value={password} onChange={(e) => setPassword(e.target.value)} type="text" className='form-control' placeholder="Password" />
                </div>
              </div>

            </div>
            <div className="buttons">
              <button onClick={() => handleSave()} className='bttn bttn-primary'>
                {user ? 'Edit' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>);

};

export default NewProjectPage;