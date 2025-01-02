import React from 'react';
import { Menu } from 'antd';

import { UserOutlined, FileTextOutlined,SearchOutlined,UserAddOutlined,QrcodeOutlined } from '@ant-design/icons';
import { useNavigate,useLocation } from 'react-router-dom';
import { pathToKey } from "../constants";

const SideMenu = ({ collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine selected key from current route
  const selectedKey = location.pathname ? pathToKey[location.pathname] : '';
  return (
    <Menu theme="dark" mode="inline" selectedKeys={[selectedKey]}>
      <Menu.SubMenu key="1" icon={<UserOutlined style={{ fontSize: '18px' }}  />} title="Admin Manager">
        <Menu.Item key="1-1" onClick={() => navigate('/adminManager/createUser')}>
          <UserAddOutlined  style={{ fontSize: '17px' }}  /> User
        </Menu.Item>
        <Menu.Item key="1-2" onClick={() => navigate('/adminManager/searchUser')}>
        <SearchOutlined style={{ fontSize: '17px' }}  /> User
        </Menu.Item>
        <Menu.Item key="1-3" onClick={() => navigate('/adminManager/createStudent')}>
        <UserAddOutlined  style={{ fontSize: '17px' }}  /> Student
        </Menu.Item>
        <Menu.Item key="1-4" onClick={() => navigate('/adminManager/searchStudent')}>
        <SearchOutlined style={{ fontSize: '17px' }}  /> Student
        </Menu.Item>
        <Menu.Item key="1-6" onClick={() => navigate('/adminManager/searchProgramYearCourses')}>
          <SearchOutlined style={{ fontSize: '17px' }}  /> ProgramYear Courses
        </Menu.Item>
        <Menu.Item key="1-5" onClick={() => navigate('/adminManager/generateQr')}>
        <QrcodeOutlined style={{ fontSize: '17px' }} /> Generate QR
        </Menu.Item>
      </Menu.SubMenu>
      <Menu.SubMenu key="2" icon={<FileTextOutlined />} title="Report Manager">
        <Menu.Item key="2-1" onClick={() => navigate('/reportManager/attendanceReport')}>
          Attendance Report
        </Menu.Item>
      </Menu.SubMenu>
    </Menu>
  );
};

export default SideMenu;
