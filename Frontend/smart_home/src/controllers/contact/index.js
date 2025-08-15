import { postData } from '../../constant/axiosClon'

export default {
    new: async (data) => {
        try {
            const response = await postData('/contact', data);
            return response
        } catch (err) {
            console.log(err)
        }
    },
}