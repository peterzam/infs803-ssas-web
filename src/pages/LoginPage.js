import React, { useState } from 'react';
import { Button, Input, Form, Typography, message } from 'antd';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from "jwt-decode";
import { login } from '../store/authSlice';
import api from '../utils/axios';
import './LoginPage.css';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [loginError, setLoginError] = useState(null);
  const [messageApi, contextHolder] = message.useMessage();

  const onFinish = async (values) => {
    setLoading(true);
    setLoginError(null);
    try {
      const response = await api.post('/auth/token', {
        userLoginId: values.username,
        password: values.password,
        grantType: 'password',
        clientSecret: 'anyhowtype32432rewrjewlrew808979324&&((3432423'
      });

      const { accessToken, refreshToken, expiresIn } = response.data;

      const claims = jwtDecode(accessToken);

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('userLoginId', values.username);
      localStorage.setItem('userName', claims.userName);
      localStorage.setItem('userAvataUrl', claims.userAvataUrl);

      dispatch(login({ 
        accessToken, 
        refreshToken, 
        expiresIn, 
        userLoginId: values.username,
        userName: claims.userName,
        userAvataUrl: claims.userAvataUrl
       }));

      messageApi.success('Login successful');
      navigate('/');
    } catch (error) {
      if (error.response?.status === 401) {
        setLoginError("Invalid username or password");
        messageApi.error('Invalid username or password"');
      } else {
        setLoginError("Login failed. Please try again later.");
        messageApi.error('Login failed. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container white-bg">
        {contextHolder}
        <div className="login-box">
          <div className="login-left">
            <div className="login-text">
              <Typography.Title level={2} style={{ color: 'white' }}>Welcome to Smart Student Attendance System</Typography.Title>
              <p style={{ color: 'white' }}>Please log in to continue.</p>
            </div>
            {/* <div className="login-logo">
              <img src={require("../assets/logo.png")} alt="SSAS Logo" style={{ height: 70, marginTop: 18, backgroundColor: 'white' }} />
            </div> */}
          </div>
          <div className="login-right dark-panel">
            <Typography.Title level={3} style={{ color: 'white', marginBottom: 30 , marginTop: 25 }}>
            User Login
            </Typography.Title>
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              initialValues={{ username: '', password: '' }}
            >
              <Form.Item name="username" rules={[{ required: true, message: 'Please enter your username' }]}> 
                <Input placeholder="User Name" size="large" />
              </Form.Item>
              <Form.Item name="password" rules={[{ required: true, message: 'Please enter your password' }]}> 
                <Input.Password placeholder="Password" size="large" />
              </Form.Item>
              <div style={{ height: 20, marginBottom: 8 }}>
                {loginError && (
                  <Typography.Text type="danger" style={{ fontSize: 14 }}>
                    {loginError}
                  </Typography.Text>
                )}
              </div>
              <Form.Item>
                <Button type="primary" htmlType="submit" block loading={loading}>
                  Sign In
                </Button>
              </Form.Item>
            </Form>
            <div className="login-footer">
              Powered by Group 18 © 2025
            </div>
          </div>
        </div>
    </div>
   );
};

export default LoginPage;
