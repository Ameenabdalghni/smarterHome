import { getData } from '../../constant/axiosClon'

export default {

    getStatistics: async () => {
        try {
            const response = await getData('/home');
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
