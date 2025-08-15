import React, { useEffect, useState } from 'react';
import { notify } from '@/config/error';
import { success } from '@/config/success';
import { useRouter } from 'next/router';
import Uploading from '../tmp/uploading';
import PageHead from '../tmp/pageHead';
import { useTranslation } from 'next-i18next';
import users from '@/controllers/users';
import houses from '@/controllers/houses';


const NewHousePage = ({ house }) => {
  const { t } = useTranslation('home');

  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState('');
  


  const handleSave = () => {
    let err = [];
    if (!name) {
      err.push('Name is required');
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
      name
    }

    let response;

    if (house) {
      response = await houses.edit(house._id, data);
    } else {
      response = await houses.new(data);
    }
    setUploading(false);

    if (response && response.success === true) {
      let msg = house ? 'House updated successfully' : 'House created successfully';
      success(msg);
      setTimeout(() => {
        router.push('/houses');
      }, 1000);
    } else {
      notify("There is an error");
    }

  };

  useEffect(() => {
    if (house) {
      setName(house.name);
    }
  }, [house]);

  return (
    <div className='categories'>
      <PageHead parent="Houses" parentHref="/houses" pageName={house ? 'Edit House' : 'New House'}/>
      <div className="container">
        {uploading &&
          <Uploading />
        }
        <div className="card mt-3">
          <div className="card-body">
            <div className="row">
              <div className="col-md-4">
                <div className="inputBox">
                  <label>Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} type="text" className='form-control' placeholder="Enter name" />
                </div>
              </div>
            

            </div>
            <div className="buttons">
              <button onClick={() => handleSave()} className='bttn bttn-primary'>
                {house ? 'Edit' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>);

};

export default NewHousePage;