import React,{useState,useEffect} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  Input,
  Button,
  Row,
  Col,
  Typography,
  Card,
  message,
} from 'antd';
import api from '../utils/axios';
import { MobileOutlined } from '@ant-design/icons';
import { useLocation } from 'react-router-dom';

const validateStudentIdAndGenerateOTP = async (studentId,classSessionId) => {
  try {
    const res = await api.post(`/attendance/validateStudentIdAndGenerateOTP`,{
      studentId,
      classSessionId
    });
    return [res.data,null];
  } catch (error) {
    return [null,error]
  }
};


const validateOTPandRecordAttendance = async (studentId,otp,classSessionId) => {
  try {
    const res = await api.post(`/attendance/validateOTPandRecordAttendance`,{
      studentId,
      otp,
      classSessionId
    });
    return [res.data,null];
  } catch (error) {
    return [null,error]
  }
};

const getErrorMessageForGetOTP=(result)=>{
debugger;
  if(!result.isValidStudent) 
  {
      return { message: "Invalid Student Id.", isError: true, goToEndPage:false };
  }else if(!result.isValidClassSession){
      return { message: "Invalid Course,You didn't take this course.", isError: true, goToEndPage: true };
  }else if(!result.isValidSessionDate){ // impossible to hit this scenairo , when we validate qr code, already validated this. 
      return { message: "Invalid Course date.", isError: true, goToEndPage: true };
  }else if(!result.isInTimeRange){   
    return { message: "The submission period for attendance has ended.", isError: true, goToEndPage: true };
  }else if(!result.isSendOTP) {
    return { message: "Failed to send OTP. Try again.", isError: true, goToEndPage: false };
  }else 
  {
    return { message: "General Error.", isError: true, goToEndPage: false };
  } 
}

const getErrorMessageForValidateOTP=(result)=>{

  if(!result.isValidStudent) 
  {
      return "Invalid Student Id.";
  }else if(!result.isValidOTP){
      return "Invalid OTP.";
  }else if(!result.isRecoredAttendance){ 
      return "Unable to record attendance.";
  }else 
  {
    return "General Error."
  } 
}


const AttendancePage = () => {
  const [otpLoading,setOtpLoading]=useState(false);
  const [loading,setLoading]=useState(false);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const location = useLocation();
  const navigate = useNavigate();

  const { classSessionId } = location.state || {};

  useEffect(() => {
    const handler = (e) => {
      setTimeout(() => {
        e.target.scrollIntoView({
          behavior: 'smooth',
          block: 'center', // center instead of top
          inline: 'nearest',
        });
      }, 300); // wait for keyboard
    };
  
    const inputs = document.querySelectorAll('input');
    inputs.forEach((input) => {
      input.addEventListener('focus', handler);
    });
  
    return () => {
      inputs.forEach((input) => {
        input.removeEventListener('focus', handler);
      });
    };
  }, []);
  

  const handleGetOtp =async () => {
    let studentId = null;
    try {
     // Validate only studentId field
     const values = await form.validateFields(['studentId']);
     studentId = values.studentId;
     // Proceed if valid
     //messageApi.success(`OTP sent for student ID ${studentId}`);
     // Call your OTP API here 
   } catch (errorInfo) {
     // Validation failed — error will be shown by AntD automatically
     // console.warn('Student ID is required', errorInfo);
     return;
   }

   try {

        setOtpLoading(true);

        const [res,error] = await validateStudentIdAndGenerateOTP(studentId,classSessionId);

        setOtpLoading(false);
        if(res.success){
            messageApi.success('OTP sent successfully');
        }else if(res)
        {
          const messageDetail = getErrorMessageForGetOTP(res.data);
          if(messageDetail.goToEndPage){
            navigate('/pub/attendanceError',{
              state: {
                message: messageDetail.message
              }
            });
          }else 
          {
            messageApi.error(messageDetail.message);
          }

        }else if(error){
          messageApi.error('Unable to send OTP.');
        }

   }catch(error){
       setOtpLoading(false);
       messageApi.error('Failed to send OTP.');
   }
 };

 const handleAttendance =async (event) => {
  event && event.preventDefault();

  let studentId = null;
  let otp= null;
  try {
   // Validate only studentId field
   const values = await form.validateFields();
   studentId = values.studentId;
   otp = values.otp;
 } catch (errorInfo) {
   // Validation failed — error will be shown by AntD automatically
   //console.warn('Student ID is required', errorInfo);
   return;
 }

 try {

      setLoading(true);

      const [res,error] = await validateOTPandRecordAttendance(studentId,otp,classSessionId);

      setLoading(false);

      if(res.success){
          messageApi.success('Your submisson has been received.');
          navigate('/pub/attendanceSuccess');
      }else if(res)
      {
        messageApi.error(getErrorMessageForValidateOTP(res.data));
      }else  if(error){
        messageApi.error('Unable to record attendance.');
      }

 }catch(error){
     messageApi.error('Failed to record attendance.');
 }
};



 
  return <div
  style={{
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    padding: '16px',
    boxSizing: 'border-box',
    backgroundColor: '#f5f5f5',
  }}
> <Card
  title={<Typography.Title level={5} style={{ margin: 0 }}>Attendance</Typography.Title>}
  bordered={true}
  //style={{ marginBottom: 24 }}
  // style={{
  //   maxWidth: 800,
  //   margin: '0 auto',
  //   paddingBottom: 24,
  //   marginTop: 40,
  //   marginBottom: 40,
  //   scrollBehavior: 'smooth',
  // }}
  style={{
    width: '100%',
    maxWidth: 800,
    scrollBehavior: 'smooth',
  }}
  headStyle={{ backgroundColor: '#fafafa', borderBottom: '1px solid #f0f0f0' }}
>
   {contextHolder}
  <Form
    form={form}
    layout="horizontal"
    labelCol={{
      xs: { span: 24 },
      sm: { span: 8 },
      md: { span: 6 },
      lg: { span: 4 },
      xl: { span: 4 },
    }}
    wrapperCol={{
      xs: { span: 24 },
      sm: { span: 16 },
      md: { span: 18 },
      lg: { span: 20 },
      xl: { span: 20 },
    }}
  >
    <Row gutter={24} justify="center">
      <Col xs={24} sm={20} md={18} lg={16} xl={14}>
        <Form.Item name="studentId" required={false} label="Student ID"  rules={[{ required: true, message: 'Student ID is required' }]}>
          <Input placeholder="Student ID" />
        </Form.Item>

        <Form.Item label="OTP">
          <Input.Group compact>
            <Form.Item name="otp" noStyle rules={[{ required: true, message: 'OTP is required' }]}>
              <Input style={{ width: 'calc(100% - 108px)' }} placeholder="Enter OTP" />
            </Form.Item>
            <Button color="purple" loading={otpLoading} variant="outlined" icon={<MobileOutlined />} onClick={handleGetOtp}>Get OTP</Button>
          </Input.Group>
        </Form.Item>
      </Col>
    </Row>
    <Row gutter={24} justify="center">
      <Col xs={24} sm={20} md={18} lg={16} xl={14} style={{ textAlign: 'center' }}>
        <Button color="cyan" variant="solid" type="primary" block htmlType="button" loading={loading} onClick={(event)=>handleAttendance(event)}>
          Submit
        </Button>
      </Col>
    </Row>
  </Form>
</Card></div>;
};

export default AttendancePage;
