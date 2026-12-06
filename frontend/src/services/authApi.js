
import axios from 'axios'

const authApi = axios.create({
  baseURL: '/auth-api/api/auth',
  headers: {
    'Content-Type': 'application/json'
  }
})

export default authApi

