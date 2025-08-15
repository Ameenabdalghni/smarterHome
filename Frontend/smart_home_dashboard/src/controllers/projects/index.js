import { getData, postData, putData, deleteData } from '../../constant/axiosClon'

export default {

    getList: async (limit, page, search) => {
        let url = `/project?limit=${limit}&page=${page}`
 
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
            const response = await getData(`/project/${id}`);
            if (response && response.success === true) {
                return response
            } else {
                return false
            }
        } catch (err) {
            console.log(err)
        }
    },
    new: async (data) => {
        try {
            const response = await postData(`/project`, data);
            if (response && response.success === true) {
                return response
            } else {
                return false
            }
        } catch (err) {
            console.log(err)
        }
    },
    edit: async (id,data) => {
        try {
            const response = await putData(`/project/${id}`, data);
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
            const response = await deleteData(`/project/${id}`);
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
