# Frontend API Usage Examples for Forgot and Reset Password

## Forgot Password

```js
fetch('/api/v1/auth/forgot-password', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ email: 'user@example.com' }),
})
  .then(res => res.json())
  .then(data => {
    console.log(data.message); // "If that email is registered, a reset token has been sent."
  })
  .catch(err => console.error('Error:', err));
```

## Reset Password

```js
fetch('/api/v1/auth/reset-password', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    token: '<token-from-email-link>',
    password: 'NewPassword123',
    passwordConfirm: 'NewPassword123',
  }),
})
  .then(res => res.json())
  .then(data => {
    console.log('Password reset successful');
  })
  .catch(err => console.error('Error:', err));
```

Replace `<token-from-email-link>` with the actual token received in the email link.

These examples use plain JavaScript fetch and can be integrated into your existing HTML/JS frontend without changing frameworks.
