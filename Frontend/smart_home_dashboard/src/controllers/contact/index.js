import { getData } from '../../constant/axiosClon'

export default {

    getList: async (limit, page, search) => {
        let url = `/contact?limit=${limit}&page=${page}`
        try {
            const response = await getData(url);
            if (response && response.success === true) {
                return response
            } else {
                return false
            }
        } catch (err) {
            console.log(err)
        }
    },

}
