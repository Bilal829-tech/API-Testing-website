import type { ReactNode } from 'react'
import styled from 'styled-components'
import { Link } from 'react-router-dom'

interface UserFields {
  first_name: string
  last_name: string
  email: string
  gender: string
  password?: string
  role?: 'admin' | 'user'
}

interface Props {
  formdata: UserFields
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  loading: boolean
  isEditMode?: boolean
  showPassword?: boolean
  showRole?: boolean
  footer?: ReactNode
}

const UserForm = ({
  formdata,
  handleChange,
  handleSubmit,
  loading,
  isEditMode,
  showPassword,
  showRole,
  footer,
}: Props) => {
  return (
    <StyledWrapper>
      <form className="form" onSubmit={handleSubmit}>
        <p className="title">{isEditMode ? 'Update User' : 'Create User'}</p>
        <p className="message">
          {isEditMode ? 'Update account details below.' : 'Create an account to continue.'}
        </p>

        <div className="flex">
          <label>
            <input
              type="text"
              className="input"
              required
              name="first_name"
              value={formdata.first_name}
              onChange={handleChange}
            />
            <span>Firstname</span>
          </label>
          <label>
            <input
              type="text"
              className="input"
              required
              name="last_name"
              value={formdata.last_name}
              onChange={handleChange}
            />
            <span>Lastname</span>
          </label>
        </div>

        <label>
          <input
            type="email"
            className="input"
            required
            name="email"
            value={formdata.email}
            onChange={handleChange}
          />
          <span>Email</span>
        </label>

        {showPassword && (
          <label>
            <input
              type="password"
              className="input"
              required={!isEditMode}
              name="password"
              value={formdata.password || ''}
              onChange={handleChange}
            />
            <span>{isEditMode ? 'New Password (optional)' : 'Password'}</span>
          </label>
        )}

        <label>
          <input
            type="text"
            className="input"
            required
            name="gender"
            value={formdata.gender}
            onChange={handleChange}
          />
          <span>Gender</span>
        </label>

        {showRole && (
          <label className="role-label">
            <span className="role-text">Role</span>
            <select
              name="role"
              value={formdata.role || 'user'}
              onChange={handleChange}
              className="role-select"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        )}

        <button className="submit" type="submit" disabled={loading}>
          {loading
            ? isEditMode
              ? 'Updating...'
              : 'Creating...'
            : isEditMode
              ? 'Update'
              : 'Create'}
        </button>

        {footer ??
          (!isEditMode && (
            <p className="signin">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          ))}
      </form>
    </StyledWrapper>
  )
}

const StyledWrapper = styled.div`
  .form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 350px;
    width: 100%;
    background-color: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.15);
    padding: 20px;
    border-radius: 20px;
    position: relative;
    color: #fff;
  }

  .title {
    font-size: 28px;
    color: #60a5fa;
    font-weight: 600;
    letter-spacing: -1px;
    position: relative;
    display: flex;
    align-items: center;
    padding-left: 30px;
  }

  .title::before,
  .title::after {
    position: absolute;
    content: '';
    height: 16px;
    width: 16px;
    border-radius: 50%;
    left: 0px;
    background-color: #60a5fa;
  }

  .title::before {
    width: 18px;
    height: 18px;
  }

  .title::after {
    width: 18px;
    height: 18px;
    animation: pulse 1s linear infinite;
  }

  .message,
  .signin {
    color: rgba(255, 255, 255, 0.55);
    font-size: 14px;
  }

  .signin {
    text-align: center;
  }

  .signin a {
    color: #60a5fa;
  }

  .signin a:hover {
    text-decoration: underline;
  }

  .flex {
    display: flex;
    width: 100%;
    gap: 6px;
  }

  .form label {
    position: relative;
  }

  .form label .input {
    width: 100%;
    padding: 10px 10px 20px 10px;
    outline: 0;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 10px;
    background: rgba(0, 0, 0, 0.35);
    color: #fff;
  }

  .form label .input + span {
    position: absolute;
    left: 10px;
    top: 15px;
    color: #9ca3af;
    font-size: 0.9em;
    cursor: text;
    transition: 0.3s ease;
  }

  .form label .input:focus + span,
  .form label .input:valid + span {
    top: 30px;
    font-size: 0.7em;
    font-weight: 600;
  }

  .form label .input:valid + span {
    color: #4ade80;
  }

  .role-label {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .role-text {
    font-size: 0.85em;
    color: #9ca3af;
  }

  .role-select {
    width: 100%;
    padding: 10px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(0, 0, 0, 0.35);
    color: #fff;
  }

  .submit {
    border: none;
    outline: none;
    background-color: #2563eb;
    padding: 10px;
    border-radius: 10px;
    color: #fff;
    font-size: 16px;
  }

  .submit:hover {
    background-color: #1d4ed8;
  }

  .submit:disabled {
    opacity: 0.6;
  }

  @keyframes pulse {
    from {
      transform: scale(0.9);
      opacity: 1;
    }
    to {
      transform: scale(1.8);
      opacity: 0;
    }
  }
`

export default UserForm
