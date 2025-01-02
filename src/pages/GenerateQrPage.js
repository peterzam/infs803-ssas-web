import React, { useState,useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Form,
  Button,
  Space,
  message,
  Table,
  Row,
  Col,
  Typography,
  Card,
  Divider,
  Select
} from 'antd';
import moment from 'moment';
import { SearchOutlined, CloseOutlined, QrcodeOutlined } from '@ant-design/icons';
import api from '../utils/axios';
import {isEmptyObject} from '../utils';
const { Option } = Select;

const getAllPrograms = async () => {
  try {
    const res = await api.get(`/admin/getAllPrograms`);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};

const getAttendanceUrl = async () => {
  try {
    const res = await api.get(`/admin/getAttendanceUrl`);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};

const getAllProgramYearByProgramId = async (id) => {
  try {
    const res = await api.get(`/admin/getAllProgramYearByProgramId/${id}`);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};

const getAllProgramYearCourseByProgramYearId = async (id) => {
  try {
    const res = await api.get(`/admin/getAllProgramYearCourseByProgramYearId/${id}`);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};

const getClassSessionByProgramYearCourseId = async (id) => {
  try {
    const res = await api.get(`/admin/getClassSessionByProgramYearCourseId/${id}`);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};

const generateDynamicSessionIdByClassSessionId = async (id) => {
  try {
    const res = await api.post(`/admin/generateDynamicSessionIdByClassSessionId`,{id});
    debugger;
    return [res.data,null];
  } catch (error) {
    return [null,error]
  }
};

const manipulateQRCodeUrl = (url,sessionId) =>{
  return url.replace('#SESSION_ID#',sessionId);
}


const GenerateQrPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [programList, setProgramList] = useState([]);
  const [programYearList, setProgramYearList] = useState([]);
  const [programYearCourseList, setProgramYearCourseList] = useState([]);
  const [classSessionList, setClassSessionList] = useState([]);
  const [messageApi, contextHolder] = message.useMessage();
  const [loadingGenerate, setLoadingGenerate] = useState(false);
  const [selectedClassSessionId, setSelectedClassSessionId] = useState(null);
  const [attendanceUrl, setAttendanceUrl] = useState(null);

  // Handle selection change
  const programHandleChange = async (selectedValue) => {
    // console.log('Selected:', selectedValue);
    const [data,error] = await getAllProgramYearByProgramId(selectedValue);
    if(!error && data.length > 0)
    {
      setProgramYearList(data);
    }else 
    {
      setProgramYearList([]); 
    }

    setProgramYearCourseList([]);
    setClassSessionList([]);
    form.resetFields(["programYearId","programYearCourseId"]);
  };

  const handleGenerateQr = async (classSessionId) => {
    try {
      setSelectedClassSessionId(classSessionId);
      setLoadingGenerate(true);
      const [data,] = await generateDynamicSessionIdByClassSessionId(classSessionId);
      setLoadingGenerate(false);
      if(data && data.success )
      {
        debugger;
        setClassSessionList((prev) =>
          prev.map((item) =>
            item.id  === classSessionId ? { ...item, sessionId: data.data.sessionId } : item
          )
        );

        messageApi.success("GR code generated successfully.");
      }else 
      {
        messageApi.error("Failed to generate GR code.");
      }
    } catch (error) {
      setLoadingGenerate(false);
      console.log(error); 
    }
  }

  const programYearHandleChange = async (selectedValue) => {
    console.log('Selected:', selectedValue);
    const [data,error] = await getAllProgramYearCourseByProgramYearId(selectedValue);
    if(!error && data.length > 0)
    {
      setProgramYearCourseList(data);
    }else 
    {
      setProgramYearCourseList([]);
    }
    
    setClassSessionList([]);
    form.resetFields(["programYearCourseId"]);
  };

  // Custom filter for search
  const programFilterOption = (input, option) =>
    option.children.toLowerCase().includes(input.toLowerCase());

  useEffect(() => {
    const fetchData = async ()=>{
        const [data,error] = await getAllPrograms();
        if(!error && data.length > 0)
        {
          setProgramList(data);
        }

        const [attendanceUrlData] = await getAttendanceUrl();
        if(attendanceUrlData && data.length > 0)
        {
          setAttendanceUrl(attendanceUrlData);
        }
    };

    fetchData();
  },[]);

  const handleSearch = async () => {
    try {
      
      //const values = form.getFieldsValue();
      const values = await form.validateFields();
      if(isEmptyObject(values))
      {
        messageApi.warning('Please enter at least one search criteria.');
      }else 
      {
        setLoading(true);  
        const result = await getClassSessionByProgramYearCourseId(values.programYearCourseId);
        setLoading(false); 

        if(result[0] && result[0].length> 0 ){
          setClassSessionList(result[0]);
        }else 
        {
          setClassSessionList([]);
          messageApi.warning('No data found!');
        }
        
      }
      
    } catch (error) {

      if(error && error.errorFields && error.errorFields.length > 0)
      {
        return;
      }
  
      setLoading(false);
      messageApi.error('Failed to fetch class sessions');
    }
  };

  const handleClear = () => {
    form.resetFields();
    setProgramYearList([]);
    setProgramYearCourseList([]);
    setClassSessionList([]);
    setLoading(false);
    setSelectedClassSessionId(null);
  };


  const handleShowQr = async (fullUrl) => {
    try {

      localStorage.setItem('qr_full_url', fullUrl);
      window.open('/pub/show/Qr', '_blank');
      // navigate('/show/Qr', {
      //   state: {
      //     fullUrl
      //   }
      // });
    } catch (error) {
      message.error('Failed to load user data');
    }
  };

  const columns = [
    {
      title: 'Session Date',
      dataIndex: 'sessionDate',
      key: 'sessionDate',
      render: (text) => {

        const customStyle = {};

        const todayDate= moment().format('DD-MM-YYYY');
        if(text === todayDate)
        {
          customStyle.background = '#ffd6d6';
          customStyle.fontWeight = 'bold';
        }
       
        return {
          props: {
            style: customStyle,
          },
          children: <span>{text}</span>,
        };
      },
    },
    {
      title: 'Start Time',
      dataIndex: 'startTime',
      key: 'startTime',
    },
    {
      title: 'End Time',
      dataIndex: 'endTime',
      key: 'endTime',
    },
    {
      title: 'Session Type',
      dataIndex: 'sessionType',
      key: 'sessionType',
    },
    {
      title: 'QR Code',
      key: 'qrCode',
      render: (_, record) => {
       return record.sessionId?
       <QRCodeSVG
       style={{ cursor: 'pointer' }}
       onClick={()=>{
        handleShowQr(manipulateQRCodeUrl(attendanceUrl,record.sessionId));
       }}
       value={manipulateQRCodeUrl(attendanceUrl,record.sessionId)}
       size={100}
       level="H"
       includeMargin
     />:"";
        
      }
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
          <Button icon={<QrcodeOutlined />} disabled={record.sessionId} onClick={() => handleGenerateQr(record.id)} loading={loadingGenerate && selectedClassSessionId===record.id} size="small">Generate</Button>
        </Space>
      )
    }
  ];

  return (
    <Card
      title={<Typography.Title level={5} style={{ margin: 0 }}>Generate QR</Typography.Title>}
      bordered={true}
      style={{ marginBottom: 24 }}
      headStyle={{ backgroundColor: '#fafafa', borderBottom: '1px solid #f0f0f0' }}
    >
        {contextHolder}
      <Form
        form={form}
        layout="horizontal"
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
      >
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item name="programId" label="(1) Program"
            rules={[{ required: true, message: 'Program is required' }]}>
                <Select
                  showSearch
                  placeholder="Select a program"
                  optionFilterProp="children"
                  onChange={programHandleChange}
                  filterOption={programFilterOption}
                >
                  {programList.map((option) => (
                    <Option key={option.id} value={option.id}>
                      {option.description}
                    </Option>
                  ))}
                </Select>
            </Form.Item>
          </Col> 
          <Col span={12}>   
            <Form.Item name="programYearId" label="(2) Program Year"
            rules={[{ required: true, message: 'Program Year is required' }]} >
              <Select
                  showSearch
                  disabled={programYearList.length===0}
                  placeholder="Select a program year"
                  optionFilterProp="children"
                  onChange={programYearHandleChange}
                  filterOption={programFilterOption}
                >
                  {programYearList.map((option) => (
                    <Option key={option.id} value={option.id}>
                      {option.year}
                    </Option>
                  ))}
                </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="programYearCourseId" label="(3) Course"
            rules={[{ required: true, message: 'Course is required' }]} >
                <Select
                  disabled={programYearCourseList.length===0}
                  dropdownStyle={{
                    width: '33vw',           // 📏 force dropdown wider than the select box
                    //maxHeight: 400,
                    //overflow: 'auto'
                  }}
                  showSearch
                  placeholder="Select a Course"
                  optionFilterProp="children"
                  filterOption={programFilterOption}
                >
                  {programYearCourseList.map((option) => (
                    <Option key={option.programYearCourseId} value={option.programYearCourseId}>
                      {option.semesterShortName}-{option.courseName}({option.startTime}-{option.endTime})
                    </Option>
                  ))}
                </Select>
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
        dataSource={classSessionList}
        rowKey="userLoginId"
        loading={loading}
        pagination={{ pageSize: 5 }}
      />
    </Card>
  );
};

export default GenerateQrPage;