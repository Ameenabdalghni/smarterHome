import { getData, postData, putData, deleteData } from '../../constant/axiosClon'

export default {

    getList: async (limit, page, search) => {
        let url = `/house/all?limit=${limit}&page=${page}`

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
    get: async (id) => {
        try {
            const response = await getData(`/house/${id}`);
            if (response && response.success === true) {
                return response
            } else {
                return false
            }
        } catch (err) {
            console.log(err)
        }
    },
    delete: async (id) => {
        try {
            const response = await deleteData(`/house/${id}`);
            if (response && response.success === true) {
                return response
            } else {
                return false
            }
        } catch (err) {
            console.log(err)
        }
    },

    getRoom: async (id) => {
        try {
            const response = await getData(`/room/${id}`);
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
