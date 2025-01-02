import React, { useState,useEffect } from 'react';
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
import {isEmptyObject,dayOfWeekToString} from '../utils';
import { SearchOutlined, CloseOutlined } from '@ant-design/icons';
import api from '../utils/axios';
const { Option } = Select;

const getAllPrograms = async () => {
  try {
    const res = await api.get(`/admin/getAllPrograms`);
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

const getAllCoursesByProgramYearId = async (id) => {
  try {
    const res = await api.get(`/admin/getAllCoursesByProgramYearId/${id}`);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};

const SearchProgramYearCoursesPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [programList, setProgramList] = useState([]);
  const [programYearList, setProgramYearList] = useState([]);
  const [dataList, setDataList] = useState([]);
  
  const [messageApi, contextHolder] = message.useMessage();
 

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

    setDataList([]);
    form.resetFields(["programYearId"]);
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
    };

    fetchData();
  },[]);

  const handleGetProgramYearDetail = async () => {
    try {
      
      //const values = form.getFieldsValue();
      const values = await form.validateFields();
      if(isEmptyObject(values))
      {
        messageApi.warning('Please enter at least one search criteria.');
      }else 
      {
        setLoading(true);  
        const result = await getAllCoursesByProgramYearId(values.programYearId);
        setLoading(false); 

        if(result[0] && result[0].length> 0 ){
          setDataList(result[0]);
        }else 
        {
          setDataList([]);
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
    // setProgramYearCourseList([]);
    setDataList([]);
    setLoading(false);
  };


  const columns = [
    { title: 'Program', dataIndex: 'programShortName', key: 'programShortName' },
    { title: 'Start Date', dataIndex: 'semesterStartDate', key: 'semesterStartDate' },
    { title: 'End Date', dataIndex: 'semesterEndDate', key: 'semesterEndDate' },
    { title: 'Course', dataIndex: 'courseName', key: 'courseName' },
    { title: 'Semester', dataIndex: 'semesterShortName', key: 'semesterShortName' },
    { title: 'Duration', key: 'id', render: (_, record) => `${record.startTime} - ${record.endTime}` },
    { title: 'Day Of Week', key: 'id', render: (_, record) => dayOfWeekToString(record.dow) },
    { title: 'Year', dataIndex:'year', key: 'year' }
  ];

  

  
  return (
    <Card
      title={<Typography.Title level={5} style={{ margin: 0 }}>Search Program Year Courses</Typography.Title>}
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
                  disabled={programYearList.length === 0}
                  placeholder="Select a program year"
                  optionFilterProp="children"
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
        </Row>
        <Divider  style={{ marginTop: 10, marginBottom: 10}} />
        <Row justify="center" >
          <Space>
            <Button type="primary" icon={<SearchOutlined />} onClick={handleGetProgramYearDetail}>Search</Button>
            <Button icon={<CloseOutlined />} onClick={handleClear}>Clear</Button>
          </Space>
        </Row>
      </Form>
      <Divider style={{ marginTop: 10, marginBottom: 10}} />

      <Table
        columns={columns}
        dataSource={dataList}
        rowKey="attendanceDt"
        loading={loading}
        pagination={{ pageSize: 5 }}
      />
    </Card>
  );
};

export default SearchProgramYearCoursesPage;
