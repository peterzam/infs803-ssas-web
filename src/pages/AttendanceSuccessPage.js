import React,{useEffect} from 'react';
import { CheckCircleOutlined } from '@ant-design/icons';
import { Typography } from 'antd';

const { Title, Text } = Typography;

const AttendanceSuccessPage = () => {
  useEffect(() => {
    // Ensure scroll is reset to top and keyboard is closed
    document.activeElement?.blur();
    window.scrollTo(0, 0);
  }, []);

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
  }}>
    <CheckCircleOutlined style={{ fontSize: '80px', color: '#52c41a' }} />
    <Title level={2} style={{ marginTop: 16,color: 'white' }}>Thank You!</Title>
    <Text style={{ fontSize: '16px',color: 'white' }}>Your submission has been received.</Text>
    </div>
  </div>
};


export default AttendanceSuccessPage;
