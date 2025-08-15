import { getData, postData, putData, deleteData, patchData } from '../../constant/axiosClon'
import axiosInstance from '../../constant/axiosClon'

export default {

    getList: async (limit, page) => {
        let url = `/house?limit=${limit}&page=${page}`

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
    create: async (data) => {
        try {
            const response = await postData('/house', data);
            return response

        } catch (err) {
            console.log(err)
        }
    },
    edit: async (id, data) => {
        try {
            const response = await putData(`/house/${id}`, data);
            return response

        } catch (err) {
            console.log(err)
        }
    },
    delete: async (id) => {
        try {
            const response = await deleteData(`/house/${id}`);
            return response
        } catch (err) {
            console.log(err)
        }
    },
    grantAccess: async (data) => {
        try {
            const response = await postData(`/house/grant-access`, data);
            return response
        } catch (err) {
            console.log(err)
        }
    },
    removeAccess: async (data) => {
        try {
            const response = await postData(`/house/remove-access`, data);
            return response
        } catch (err) {
            console.log(err)
        }
    },


    createRoom: async (data) => {
        try {
            const response = await postData('/room', data);
            return response

        } catch (err) {
            console.log(err)
        }
    },
    getRoom: async (id) => {
        try {
            const response = await getData(`/room/${id}`);
            return response

        } catch (err) {
            console.log(err)
        }
    },
    editRoom: async (id, data) => {
        try {
            const response = await putData(`/room/${id}`, data);
            return response

        } catch (err) {
            console.log(err)
        }
    },
    deleteRoom: async (id) => {
        try {
            const response = await deleteData(`/room/${id}`);
            return response
        } catch (err) {
            console.log(err)
        }
    },


    createDevice: async (data, photoFile = null) => {
        try {
            let response;
            
            if (photoFile) {
                // If photo is provided, use FormData for multipart upload
                const formData = new FormData();
                
                // Add text fields
                Object.keys(data).forEach(key => {
                    formData.append(key, data[key]);
                });
                
                // Add photo file
                formData.append('photo', photoFile);
                
                // Use axios instance for multipart upload
                response = await axiosInstance.post('/device', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                });
                
                return response.data;
            } else {
                // Regular JSON upload
                response = await postData('/device', data);
                return response;
            }

        } catch (err) {
            console.log(err);

            // Backend responded with structured error
            if (err.response?.data) {
                return err.response.data;
            }

            // Fallback error
            return {
                success: false,
                message: err.message || 'An unexpected error occurred',
            };
        }
    },

    analyzeDevicePhoto: async (data, photoFile) => {
        try {
            console.log('analyzeDevicePhoto called with:', { data, photoFile });
            const formData = new FormData();
            
            // Add text fields
            Object.keys(data).forEach(key => {
                formData.append(key, data[key]);
            });
            
            // Add photo file
            formData.append('photo', photoFile);
            
            console.log('FormData created:', formData);
            
            // Use axios instance for multipart upload
            const response = await axiosInstance.post('/device/analyze-photo', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            
            console.log("Photo analysis response:", response);
            return response.data;
        } catch (err) {
            console.log("Photo analysis error:", err);

            // Backend responded with structured error
            if (err.response?.data) {
                return err.response.data;
            }

            // Fallback error
            return {
                success: false,
                message: err.message || 'An unexpected error occurred',
            };
        }
    },
    flipDevice: async (id) => {
        try {
            const response = await patchData(`/device/${id}/flip-status`);
            return response

        } catch (err) {
            console.log(err)
        }
    },
    getDevice: async (id) => {
        try {
            const response = await getData(`/device/${id}`);
            return response

        } catch (err) {
            console.log(err)
        }
    },
    editDevice: async (id, data) => {
        try {
            const response = await putData(`/device/${id}`, data, {
                headers: {
                    'Content-Type': data instanceof FormData ? 'multipart/form-data' : 'application/json',
                },
            });
            return response

        } catch (err) {
            console.log(err)
        }
    },
    updateDeviceSchedule: async (deviceId, data) => {
        try {
            // PATCH /device/:deviceId/schedule   →  backend route we created earlier
            const response = await patchData(`/device/${deviceId}/schedule`, data);
            return response;
        } catch (err) {
            console.log(err);

            // If backend sent a structured error, bubble it up for <notify>
            if (err?.response?.data) return err.response.data;

            return {
                success: false,
                message: err.message || 'An unexpected error occurred',
            };
        }
    },
    deleteDevice: async (id) => {
        try {
            const response = await deleteData(`/device/${id}`);
            return response
        } catch (err) {
            console.log(err)
        }
    },

    // Turn all devices in a room on/off
    toggleAllDevicesInRoom: async (roomId, action) => {
        try {
            const response = await patchData(`/device/room/${roomId}/toggle-all`, { action });
            return response;
        } catch (err) {
            console.log(err);
            if (err?.response?.data) return err.response.data;
            return {
                success: false,
                message: err.message || 'An unexpected error occurred',
            };
        }
    },

    // Turn all devices in a house on/off
    toggleAllDevicesInHouse: async (houseId, action) => {
        try {
            const response = await patchData(`/device/house/${houseId}/toggle-all`, { action });
            return response;
        } catch (err) {
            console.log(err);
            if (err?.response?.data) return err.response.data;
            return {
                success: false,
                message: err.message || 'An unexpected error occurred',
            };
        }
    },
}
