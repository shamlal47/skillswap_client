 export const authToken = {
    getAuthToken: async () => {
        return localStorage.getItem("token")
    },
    setAuthToken: async (token:string) => {
        localStorage.setItem("token", token)
    },
    removeAuthToken: async () => {
        localStorage.removeItem("token")
    }
 }