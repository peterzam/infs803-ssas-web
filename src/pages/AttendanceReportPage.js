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
  Select,
  Input
} from 'antd';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { SearchOutlined, CloseOutlined, FilePdfOutlined } from '@ant-design/icons';
import api from '../utils/axios';
import {isEmptyObject} from '../utils';
import { genPdfFlowListWithSummary } from '../services/pdf.service';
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

const getAllProgramYearCourseByProgramYearId = async (id) => {
  try {
    const res = await api.get(`/admin/getAllProgramYearCourseByProgramYearId/${id}`);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};

const generateAttendanceReport = async (data) => {
  try {
    const res = await api.post(`/report/generateAttendanceReport`,data,);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};


const AttendanceReportPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [programList, setProgramList] = useState([]);
  const [programYearList, setProgramYearList] = useState([]);
  const [programYearCourseList, setProgramYearCourseList] = useState([]);
  const [dataList, setDataList] = useState([]);
  const [filterData, setFilterData] = useState({});
  const [loadingPdf, setLoadingPdf] = useState(false);
  
  const userName = useSelector(state => state.auth.userName);
  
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

    form.resetFields(["programYearId","programYearCourseId"]);
    
    setProgramYearCourseList([]);
    setDataList([]);
  };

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

    form.resetFields(["programYearCourseId"]);
    setDataList([]);
  };

  const programYearCourseHandleChange= async () => {
    setDataList([]);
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

  const handleGenerateReport = async () => {
    try {
      
      //const values = form.getFieldsValue();
      const values = await form.validateFields();
      if(isEmptyObject(values))
      {
        messageApi.warning('Please enter at least one search criteria.');
      }else 
      {
        setFilterData(values);
        setLoading(true);  
        const result = await generateAttendanceReport(values);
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
    setProgramYearCourseList([]);
    setDataList([]);
    setLoading(false);
  };


  const columns = [
    {
      title: 'Student Id',
      dataIndex: 'studentId',
      key: 'studentId'
    },
    {
      title: 'First Name',
      dataIndex: 'firstName',
      key: 'firstName'
    },
    {
      title: 'Attendance Date Time',
      dataIndex: 'attendanceDt',
      key: 'attendanceDt'
    },
    {
      title: 'Day Of Week',
      dataIndex: 'weekdayAbbr',
      key: 'weekdayAbbr'
    },
    { title: 'Duration', 
      key: 'id',
      dataIndex: 'duration', // not useing to display data , just for PDF
       render: (_, record) => `${record.startTime} - ${record.endTime}` },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Course Name',
      dataIndex: 'courseName',
      key: 'courseName',
    },
    {
      title: 'Program',
      dataIndex: 'programShortName',
      key: 'programShortName',
    },
    {
      title: 'Year',
      dataIndex: 'year',
      key: 'year',
    }
  ];

  const buildFilter = () => {
    console.log("**buildFilter", new Date());
    const filterList = [];
    
    const selProgram = programList.find(row=>row.id===filterData.programId);
    const selProgramYear = programYearList.find(row=>row.id===filterData.programYearId);
    const selProgramYearCourse = programYearCourseList.find(row=>row.programYearCourseId===filterData.programYearCourseId);
    filterList.push(["Program",selProgram.description]);
    filterList.push(["Program Year",selProgramYear.year]);
    filterData.programYearCourseId && filterList.push(["Course",`${selProgramYearCourse.semesterShortName}-${selProgramYearCourse.courseName}(${selProgramYearCourse.startTime}-${selProgramYearCourse.endTime})`]);
    filterData.studentId && filterList.push(["Student Id",filterData.studentId]);
    filterList.push([
      `Date Time :`,
      ` ${moment().format("DD/MM/YYYY HH:mm a")}`,
    ]);
    filterList.push([`Generated By :`, ` ${userName}`]);
    return filterList;
  };

  const handlePdf = (e) => {
    setLoadingPdf(true);
   
   const reportDataList= dataList.map(row=>{
      row.duration = `${row.startTime} - ${row.endTime}`;
      return row;
    })

    genPdfFlowListWithSummary(
      {
        filterData: buildFilter(),
        filterHeader:"Input Selection",
        tables: [
          {
            title:"Report Detail",
            width: [30, 40, 70, 40, 50, 40,150,40 ,40],
            data: reportDataList,
            headerNames: [
              ...columns.map((item) => {
                return { header: item.title, key: item.dataIndex };
              }),
            ],
          },
        ],
        header: "Attendance Report",
      },
      null,
      null,
      (err) => {
        setLoadingPdf(false);
      }
    );
  };

  return (
    <Card
      title={<Typography.Title level={5} style={{ margin: 0 }}>Attendance Report</Typography.Title>}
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
            <Form.Item name="programYearCourseId" label="(3) Course" >
                <Select
                  allowClear
                  dropdownStyle={{
                    width: '33vw',           // 📏 force dropdown wider than the select box
                    //maxHeight: 400,
                    //overflow: 'auto'
                  }}
                  disabled={programYearCourseList.length===0}
                  showSearch
                  placeholder="Select a Course"
                  optionFilterProp="children"
                  onChange={programYearCourseHandleChange}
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
          <Col span={12}>
            <Form.Item name="studentId" label="Student Id" >    
                 <Input placeholder="Enter student id" /> 
            </Form.Item>
          </Col>  
        </Row>
        <Divider  style={{ marginTop: 10, marginBottom: 10}} />
        <Row justify="center" >
          <Space>
            <Button type="primary" icon={<SearchOutlined />} onClick={handleGenerateReport}>Search</Button>
            <Button icon={<CloseOutlined />} onClick={handleClear}>Clear</Button>
          </Space>
        </Row>
      </Form>
      <Row>
        <Col span={24} align="right" style={{marginBottom:10}}>
        <Button
              style={{ marginBottom: 0 }}
              color="danger" 
              variant="outlined"
              disabled={dataList.length === 0}
              loading={loadingPdf}
              onClick={(e) => {
                handlePdf(e);
              }}

              icon={<FilePdfOutlined />}
            >
              
              &nbsp;PDF
            </Button>
        </Col>
      </Row>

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

export default AttendanceReportPage;
