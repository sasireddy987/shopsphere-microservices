
import { useState } from 'react'
import { UserPlus, LoaderCircle, AlertCircle, X } from 'lucide-react'
import authApi from '../services/authApi'

function Register({ onRegister, onClose, onSwitchToLogin }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError('Phone number must contain exactly 10 digits.')
      return
    }

    setLoading(true)

    try {
      const response = await authApi.post('/register', form)

      onRegister(response.data)
    } catch (err) {
      console.error('Registration failed:', err)

      const data = err.response?.data

      const validationMessage = Array.isArray(data?.errors)
        ? data.errors.map(item => item.defaultMessage || item.message).filter(Boolean).join(', ')
        : null

      setError(
        validationMessage ||
        data?.message ||
        'Registration failed. Please check your details and try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-overlay">
      <div className="register-card">

        <button
          type="button"
          className="login-close"
          onClick={onClose}
          aria-label="Close registration"
        >
          <X />
        </button>

        <div className="login-heading">
          <UserPlus size={34} />
          <h2>Create Account</h2>
          <p>Join the ShopSphere community</p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="register-fields">

            <div>
              <label htmlFor="firstName">First Name</label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                placeholder="First name"
                value={form.firstName}
                onChange={handleChange}
                maxLength={50}
                required
              />
            </div>

            <div>
              <label htmlFor="lastName">Last Name</label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                placeholder="Last name"
                value={form.lastName}
                onChange={handleChange}
                maxLength={50}
                required
              />
            </div>

            <div className="register-full">
              <label htmlFor="register-email">Email Address</label>
              <input
                id="register-email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-full">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="10-digit phone number"
                value={form.phone}
                onChange={handleChange}
                maxLength={10}
                pattern="[0-9]{10}"
                required
              />
            </div>

            <div className="register-full">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                name="password"
                type="password"
                placeholder="Create a strong password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                maxLength={72}
                required
              />
            </div>

            <div className="register-full">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <p className="password-hint">
            Password must contain uppercase, lowercase, number and special character.
          </p>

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
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus size={18} />
                Register
              </>
            )}
          </button>

        </form>

        <p className="register-login-link">
          Already have an account?{' '}
          <button type="button" onClick={onSwitchToLogin}>
            Login
          </button>
        </p>

      </div>
    </div>
  )
}

export default Register

