import React from 'react';
import { Avatar, Typography, Divider, Dropdown, Button } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';

const UserInfo = ({ collapsed, userMenu }) => {
  const userName = useSelector(state => state.auth.userName);
  const userAvataUrl = useSelector(state => state.auth.userAvataUrl);

  return (
    <div style={{ padding: collapsed ? '16px 8px' : '1px 16px', textAlign: 'center' }}>
      <Avatar 
        size={collapsed ? 40 : 64}
        src={ userAvataUrl ? userAvataUrl : require('../assets/man-placeholder.jpeg')} 
        style={{ marginBottom: 8 }} 
      />
      {!collapsed && (
        <>
          <Dropdown overlay={userMenu} placement="bottomCenter">
            <Button type="text" style={{ color: '#fff', marginTop: 8 }}>
              {userName?userName:'User Name'} <DownOutlined />
            </Button>
          </Dropdown>
          <Typography.Text style={{ fontSize: 12, color: '#ccc', display: 'block' }}>
            Admin
          </Typography.Text>
        </>
      )}
      <Divider style={{ margin: '12px 0', backgroundColor: '#555' }} />
    </div>
  );
};

export default UserInfo;
