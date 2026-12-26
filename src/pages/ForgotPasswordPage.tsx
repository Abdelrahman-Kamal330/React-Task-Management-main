import { useState, SubmitEvent } from 'react';
import { Link } from 'react-router-dom';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();

    if (!email) {
      setError('Please enter a valid email');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>TaskFlow</h1>
        <p className="auth-subtitle">Reset your password</p>

        {submitted ? (
          <p className="auth-success">
            If an account exists for {email}, we sent a password reset link.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {error && <p className="auth-error">{error}</p>}

            <button type="submit">Send reset link</button>
          </form>
        )}

        <p className="auth-footer">
          <Link to="/login">Back to sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
