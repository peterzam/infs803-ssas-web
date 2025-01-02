import React, { useState, useEffect } from 'react';
import { Layout, Spin, Button, Modal, Menu, Breadcrumb, Typography } from 'antd';
import { HomeOutlined,  InfoCircleOutlined, LogoutOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import HeaderBar from './components/HeaderBar';
import SideMenu from './components/SideMenu';
import UserInfo from './components/UserInfo';
import FooterBar from './components/FooterBar';
import { logout, restoreSession } from './store/authSlice';
import { pathToBreadcrumb } from "./constants";

import './App.css';

const { Header, Sider, Content, Footer } = Layout;

const App = () => {
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated);
  const dispatch = useDispatch();
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [aboutVisible, setAboutVisible] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(restoreSession());
    setTimeout(() => setLoading(false), 500);
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const toggleCollapse = () => setCollapsed(!collapsed);

  const userMenu = (
    <Menu>
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Logout
      </Menu.Item>
    </Menu>
  );

  const pathSnippets =  pathToBreadcrumb[location.pathname].split('/').filter(i => i);
  const breadcrumbItems = [
    <Breadcrumb.Item key="home">
      <HomeOutlined />
    </Breadcrumb.Item>,
    ...pathSnippets.map((_, index) => {
      const url = `/${pathSnippets.slice(0, index + 1).join('/')}`;
      return <Breadcrumb.Item key={url}>{pathSnippets[index].replace(/\b\w/g, c => c.toUpperCase())}</Breadcrumb.Item>;
    })
  ];

 // const pageTitle = pathSnippets.length ? pathSnippets[pathSnippets.length - 1].replace(/\b\w/g, c => c.toUpperCase()) : 'Dashboard';

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', margin: 0, padding: 0, overflow: 'hidden', fontFamily: 'Segoe UI, Roboto, sans-serif' }}>
      <Layout style={{ height: '100%', overflow: 'hidden', background: '#f4f6f8' }}>
        <Sider collapsed={collapsed} width={230} style={{ backgroundColor: '#001529', overflow: 'auto', boxShadow: '2px 0 6px rgba(0, 21, 41, 0.35)' }}>
          <HeaderBar  collapsed={collapsed} toggleCollapse={toggleCollapse} />          
          <div style={{ backgroundColor: '#001529', textAlign: 'center', paddingTop: 8 }}>
            <UserInfo collapsed={collapsed} userMenu={userMenu} />
          </div>
          <div style={{ backgroundColor: '#001529', flex: 1 }}>
            <SideMenu collapsed={collapsed} />
          </div>
        </Sider>
        <Layout style={{ display: 'flex', flexDirection: 'column' }}>
          <Header style={{ background: '#ffffff', padding: '12px 24px', borderBottom: '1px solid #e0e0e0', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Breadcrumb>{breadcrumbItems}</Breadcrumb>
                {/* <Typography.Text style={{ fontSize: 16, margin: 0 }} strong>{pageTitle} Page</Typography.Text> */}
              </div>
              <div>
                <Typography.Text strong style={{ marginRight: 24, fontSize: 30 }}>Smart Student Attendance System</Typography.Text>
                <Button type="link" icon={<InfoCircleOutlined />} onClick={() => setAboutVisible(true)}>About</Button>
              </div>
            </div>
          </Header>
          <Content style={{ flex: 1, margin: '16px', background: '#fff', padding: '24px', borderRadius: '12px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <Outlet />
          </Content>
          <Footer style={{ textAlign: 'center', backgroundColor: '#ffffff', borderTop: '1px solid #f0f0f0' }}>
            <FooterBar />
          </Footer>
        </Layout>
        <Modal
          title="About"
          open={aboutVisible}
          onCancel={() => setAboutVisible(false)}
          footer={null}
        >
          <p>Smart Student Attendance System ©2025</p>
          <p>Developed by Group 18.</p>
        </Modal>
      </Layout>
    </div>
  );
};

export default App;
