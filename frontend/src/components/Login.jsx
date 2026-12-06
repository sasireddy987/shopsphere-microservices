
import { useState } from 'react'
import { LogIn, LoaderCircle, AlertCircle, X } from 'lucide-react'
import authApi from '../services/authApi'

function Login({ onLogin, onClose }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await authApi.post('/login', {
        email,
        password
      })

      const user = response.data

      sessionStorage.setItem('accessToken', user.accessToken)
      sessionStorage.setItem('user', JSON.stringify({
        userId: user.userId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }))

      onLogin(user)
    } catch (err) {
      console.error('Login failed:', err)

      setError(
        err.response?.data?.message ||
        'Login failed. Please check your email and password.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-overlay">
      <div className="login-card">
        <button
          type="button"
          className="login-close"
          onClick={onClose}
          aria-label="Close login"
        >
          <X />
        </button>

        <div className="login-heading">
          <LogIn size={34} />
          <h2>Welcome Back</h2>
          <p>Sign in to your ShopSphere account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            required
          />

          {error && (
            <div className="login-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="loading-spinner" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn size={18} />
                Login
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login

