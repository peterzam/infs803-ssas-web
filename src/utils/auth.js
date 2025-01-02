import api from './axios';
export const revokeToken = async (userLoginId, refreshToken) => {
    try {
      await api.post('/auth/token', {
        userLoginId,
        grantType: 'revoke_token',
        refreshToken,
        clientSecret: 'anyhowtype32432rewrjewlrew808979324&&((3432423'
      });
    } catch (err) {
      console.error('Failed to revoke token:', err);
    }
};

