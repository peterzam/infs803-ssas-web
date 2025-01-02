import React from 'react';
import { CloseCircleOutlined } from '@ant-design/icons';
import { useLocation } from 'react-router-dom';
import { Typography } from 'antd';

const { Text } = Typography;

const AttendanceErrorPage = () => {
  const location = useLocation();

  const { message } = location.state || {};

  return  <div style={{
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#d9d9d9',
    padding: '16px',
    boxSizing: 'border-box',
  }}>
    <div style={{
    backgroundColor: '#6a8f96',
    padding: '24px',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '400px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  }}>
    <CloseCircleOutlined style={{ fontSize: '80px', color: 'red', margin: '20px' }} />
    <Text style={{ fontSize: '18px',color: 'white' }}>{message}</Text>
    </div>
  </div>
};


export default AttendanceErrorPage;
