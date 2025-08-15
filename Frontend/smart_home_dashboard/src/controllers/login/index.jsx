import { postData, postLoginData } from '../../constant/axiosClon'

export default {

    submitLogin: async (data) => {
        try {
            const response = await postLoginData('/admin/auth/login', data);
            return response
        } catch (err) {
            console.log(err)
        }
    },

}
