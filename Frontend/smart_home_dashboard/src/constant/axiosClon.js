import axios from 'axios';
import cookies from 'js-cookie';
import { API } from '@/const';
import { ForberidenAlert } from '@/components/tmp/forberidenAlert';

const instance = axios.create({
  baseURL: API,
});

instance.interceptors.request.use((config) => {
  const token = cookies.get('smh-admin:token');
  if (token) {
    config.headers.Authorization = token;
  }
  config.headers['Accept-Language'] = '*';
  return config;
}, (error) => {
  return Promise.reject(error);
});


export const getData = async (url) => {
  try {
    const res = await instance.get(url);
    if (res && res.status === 200) {
      return res.data;
    } else {
      console.log('Error fetching data');
      return false;
    }
  } catch (err) {
    if (err.response && err.response.status === 403) {
      ForberidenAlert();
    }
    console.log('Error fetching data', err);
    return false;
  }
};

export const postData = async (url, data) => {
  try {
    const res = await instance.post(url, data);
    console.log(res);
    
    if (res && res.status === 201) {
      return res.data;
    } else {
      console.log('Error posting data1111');
      return false;
    }
  } catch (err) {
    console.log('Error posting data222', err);
    return err;
  }
};
export const postLoginData = async (url, data) => {
  try {
    const res = await instance.post(url, data);
    console.log(res);
    
    if (res && res.status === 200) {
      return res.data;
    } else {
      console.log('Error posting data1111');
      return false;
    }
  } catch (err) {
    console.log('Error posting data222', err);
    return err;
  }
};

export const putData = async (url, data) => {
  try {
    const res = await instance.put(url, data);
    console.log(res);
    
    if (res && res.status === 200) {
      return res.data;
    } else {
      console.log('Error updating data');
      return false;
    }
  } catch (err) {
    console.log('Error updating data', err);
    return false;
  }
};

export const patchData = async (url, data) => {
  try {
    const res = await instance.patch(url, data);
    if (res && res.success === 200) {
      return res.data;
    } else {
      console.log('Error patching data');
      return false;
    }
  } catch (err) {
    console.log('Error patching data', err);
    return false;
  }
};

export const deleteData = async (url) => {
  try {
    const res = await instance.delete(url);
    console.log(res);
    
    if (res && res.status === 200) {
      return res.data;
    } else {
      console.log('Error deleting data');
      return false;
    }
  } catch (err) {
    console.log('Error deleting data', err);
    return false;
  }
};

export default instance;
