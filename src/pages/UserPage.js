import React, { useState, useRef , useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Form, Input, Button, Space, message, Upload, Avatar, Modal, Row, Col, Switch, Typography, Card , Divider } from 'antd';
import { UploadOutlined, CameraOutlined, SaveOutlined, CloseOutlined } from '@ant-design/icons';
import Webcam from 'react-webcam';
import api from '../utils/axios'; // Axios instance with auth header
import { isHttpOrHttpsUrl } from '../utils';

const { Search } = Input;





const CreateUserForm = () => {
  const [form] = Form.useForm();
  const [previewImage, setPreviewImage] = useState(null);
  const [webcamVisible, setWebcamVisible] = useState(false);
  const [isExistingUser, setIsExistingUser] = useState(false);
  const webcamRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [disabledForm,setDisabledForm] = useState(true);
  const [userId,setUserId] = useState(null);
  const [messageApi, contextHolder] = message.useMessage();
  const location = useLocation();

const { userLoginId } = location.state || {};

useEffect(() => {
  const fetchData = async () => {
    if (userLoginId) {
      console.log('Got data from route state:', { userLoginId });
      await handleSearch(userLoginId);
    } else {
      console.warn('Missing navigation state — fallback or redirect if needed.');
    }
  };

  fetchData();
}, [userLoginId]);// eslint-disable-line react-hooks/exhaustive-deps


  const handleCapture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setPreviewImage(imageSrc);
    setWebcamVisible(false);
  };

  const uploadProps = {
    beforeUpload: (file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
      return false;
    }
  };

  const handleSearch = async (userLoginId) => {
    try {
      const res = await api.get(`/admin/userByLoginId/${userLoginId}`);
     
      if(res.data && res.data.success )
      {
        const { id,fullName, mobileNo, password, emailAddress, recordStatus, photo } = res.data.data;
        form.setFieldsValue({ fullName, mobileNo, password, emailAddress, recordStatus: recordStatus === 'A', userLoginId });

        setPreviewImage(photo);
        setIsExistingUser(true);
        messageApi.success('User data loaded');
        setUserId(id);
        setDisabledForm(false);
      }else if(res.data && res.data.success === false)
      {
        setDisabledForm(false);
      }

    } catch (error) {
      setIsExistingUser(false);
      messageApi.warning('No user found. You can create a new user.');
      setDisabledForm(false);
    }
  };

  const handleSave = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        recordStatus: values.recordStatus ? 'A' : 'I',
        photo: previewImage,
      };
      if (isExistingUser) {
        
        // if photo is not http or https, 
        // photo is already upload and no need to pass this info to backend
        // only new photo will be uploaded
        if(isHttpOrHttpsUrl(previewImage))
        {
             delete payload.photo;  
        } 
        await api.put(`/admin/updateUser/${userId}`, payload);
        messageApi.success('User updated successfully');
        // if(payload.recordStatus === 'I')
        // {
        //   handleClear();
        // }
      } else {
        const result =  await api.post('/admin/createUser', payload);
        setUserId(result.data.data.id);
        result.data.data.photo && setPreviewImage(result.data.data.photo);
        setIsExistingUser(true);
        messageApi.success('User created successfully');
      }
      // form.resetFields();
      // setPreviewImage(null);
      // setIsExistingUser(false);
    } catch (err) {
      console.error(err);
      messageApi.error('Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    form.resetFields();
    setPreviewImage(null);
    setIsExistingUser(false);
    setDisabledForm(true);
    setUserId(null);
  };

  return (
    <Card
      title={<Typography.Title level={5} style={{ margin: 0 }}>User Creation Form</Typography.Title>}
      bordered={true}
      style={{ marginBottom: 24 }}
      headStyle={{ backgroundColor: '#fafafa', borderBottom: '1px solid #f0f0f0' }}
    >
      {contextHolder}
      <Form
        form={form}
        layout="horizontal"
        onFinish={handleSave}
        labelCol={{ span: 8 }}
        wrapperCol={{ span: 16 }}
        validateTrigger="onSubmit"
        initialValues={{
          fullName: '',
          userLoginId: '',
          mobileNo: '',
          password: '',
          emailAddress: '',
          recordStatus: true
        }}
      >
        <Row gutter={24}>
          <Col span={16}>
            <Form.Item name="userLoginId" label="User Login ID" rules={[{ required: true, message: 'User Login ID is required' }]} validateTrigger="onSubmit">
              {/* <Input /> */}
              <Search placeholder="Enter or search ID" onSearch={handleSearch} enterButton allowClear disabled={!disabledForm} />
            </Form.Item>
            <Form.Item name="fullName" label="Full Name" rules={[{ required: true, message: 'Full Name is required' }]} validateTrigger="onSubmit">
              <Input disabled={disabledForm} />
            </Form.Item>
            <Form.Item name="mobileNo" label="Mobile Number" rules={[{ required: true, message: 'Mobile Number is required' }]} validateTrigger="onSubmit">
              <Input disabled={disabledForm} maxLength={10} />
            </Form.Item>
            <Form.Item name="password" label="Password" rules={[{ required: !isExistingUser, message: 'Password is required' }]} validateTrigger="onSubmit">
              <Input.Password disabled={disabledForm} />
            </Form.Item>
            <Form.Item name="emailAddress" label="Email" rules={[{ required: true, type: 'email', message: 'A valid email is required' }]} validateTrigger="onSubmit">
              <Input disabled={disabledForm} />
            </Form.Item>
            <Form.Item name="recordStatus" label="Record Status" valuePropName="checked">
              <Switch disabled={disabledForm} checkedChildren="Active" unCheckedChildren="Inactive" />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item label="User Photo" labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
              <div style={{ textAlign: 'center' }}>
                <Avatar shape="square" size={150} src={previewImage?previewImage:require('../assets/man-placeholder.jpeg')} style={{ marginBottom: 16 }} />
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Upload {...uploadProps} disabled={disabledForm} showUploadList={false}> <Button icon={<UploadOutlined />} block>Upload Photo</Button> </Upload>
                  <Button disabled={disabledForm} icon={<CameraOutlined />} onClick={() => setWebcamVisible(true)} block>Take Photo</Button>
                </Space>
              </div>
            </Form.Item>
          </Col>
        </Row>

        <Divider style={{ marginTop: 10, marginBottom: 10 }} />
        <Row justify={"center"} style={{ marginBottom: -15 }}>
            <Space>
              <Button disabled={disabledForm} type="primary" icon={<SaveOutlined />} htmlType="submit" loading={loading} > {isExistingUser ? 'Update' : 'Create'} </Button>
              <Button disabled={disabledForm} icon={<CloseOutlined />} onClick={handleClear}>Clear</Button>
            </Space>
          
        </Row>

        <Modal title="Capture Photo" open={webcamVisible} onOk={handleCapture} onCancel={() => setWebcamVisible(false)} okText="Capture">
          <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" width="100%" />
        </Modal>
      </Form>
    </Card>
  );
};

export default CreateUserForm;
