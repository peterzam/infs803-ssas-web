import React, { useState } from 'react';
import {
  Form,
  Input,
  Button,
  Space,
  message,
  Table,
  Row,
  Col,
  Typography,
  Card,
  Divider,
  Popconfirm
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { SearchOutlined, EditOutlined, CloseOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../utils/axios';
import {isEmptyObject} from '../utils';

const UserSearchForm = () => {
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  const handleSearch = async () => {
    try {
      
      const values = form.getFieldsValue();
      if(isEmptyObject(values))
      {
        messageApi.warning('Please enter at least one search criteria.');
      }else 
      {
        setLoading(true);  
        const res = await api.post('/admin/searchUsers', values);
        setLoading(false); 

        if(res.data.data && res.data.data.length> 0 ){
          setData(res.data.data);
        }else 
        {
          messageApi.warning('No data found!');
        }
        
      }
      
    } catch (error) {
      setLoading(false);
      messageApi.error('Failed to fetch users');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/deleteUser/${id}`);
      messageApi.success('User deleted successfully');
      handleSearch(); // Refresh table
    } catch (error) {
      messageApi.error('Failed to delete user');
    }
  };

  const handleClear = () => {
    form.resetFields();
    setData([]);
  };

  const handleEdit = async (userLoginId) => {
    try {
      
      navigate('/adminManager/createUser', {
        state: {
          userLoginId
        }
      });
    } catch (error) {
      message.error('Failed to load user data');
    }
  };

  const columns = [
    {
      title: 'User Login ID',
      dataIndex: 'userLoginId',
      key: 'userLoginId',
    },
    {
      title: 'Full Name',
      dataIndex: 'fullName',
      key: 'fullName',
    },
    {
      title: 'Mobile Number',
      dataIndex: 'mobileNo',
      key: 'mobileNo',
    },
    {
      title: 'Email',
      dataIndex: 'emailAddress',
      key: 'emailAddress',
    },
    {
      title: 'Record Status',
      dataIndex: 'recordStatus',
      key: 'recordStatus',
      render: (status) => status === 'A' ? 'Active' : 'Inactive'
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record.userLoginId)} size="small">Edit</Button>
          {/* <Button icon={<StopOutlined />} size="small" danger>Disable</Button> */}
          <Popconfirm
            title="Are you sure to delete this user?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button icon={<DeleteOutlined />} size="small" danger>Delete</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <Card
      title={<Typography.Title level={5} style={{ margin: 0 }}>Search User</Typography.Title>}
      bordered={true}
      style={{ marginBottom: 24 }}
      headStyle={{ backgroundColor: '#fafafa', borderBottom: '1px solid #f0f0f0' }}
    >
        {contextHolder}
      <Form
        form={form}
        layout="horizontal"
        labelCol={{ span: 8 }}
        wrapperCol={{ span: 16 }}
      >
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item name="userLoginId" label="User Login ID">
              <Input />
            </Form.Item>
            <Form.Item name="fullName" label="Full Name">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="mobileNo" label="Mobile Number">
              <Input maxLength={10} />
            </Form.Item>
            <Form.Item name="emailAddress" label="Email">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Divider  style={{ marginTop: 10, marginBottom: 10}} />
        <Row justify="center" >
          <Space>
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>Search</Button>
            <Button icon={<CloseOutlined />} onClick={handleClear}>Clear</Button>
          </Space>
        </Row>
      </Form>

      <Divider style={{ marginTop: 10, marginBottom: 10}} />

      <Table
        columns={columns}
        dataSource={data}
        rowKey="userLoginId"
        loading={loading}
        pagination={{ pageSize: 5 }}
      />
    </Card>
  );
};

export default UserSearchForm;