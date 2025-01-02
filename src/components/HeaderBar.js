import React from 'react';
import { Button } from 'antd';
import {  MenuOutlined } from '@ant-design/icons';

const HeaderBar = ({ collapsed,toggleCollapse }) => 
   (<div style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',backgroundColor: '#00374a' }}>
            <Button type="text" icon={<MenuOutlined />} onClick={toggleCollapse} style={{ color: '#fff' }} />
            {!collapsed && <img src={require("../assets/menu_logo.png")} alt="logo" style={{ height: 30, width: 120,marginRight: 20 }} />}
          </div>)

export default HeaderBar;
