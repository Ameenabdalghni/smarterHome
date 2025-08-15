import { postData, postLoginData } from '../../constant/axiosClon'

export default {

    login: async (data) => {
        try {
            const response = await postData('/user/login', data);
            return response
        } catch (err) {
            console.log(err)
        }
    },
    register: async (data) => {
        try {
            const response = await postData('/user/register', data);
            return response
        } catch (err) {
            console.log(err)
        }
    },

}
