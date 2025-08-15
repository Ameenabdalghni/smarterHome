import { getData } from '../../constant/axiosClon'

export default {

  getList: async () => {
    try {
      const response = await getData('/notification');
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
