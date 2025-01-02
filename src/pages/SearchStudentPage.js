import React, { useState,useEffect } from 'react';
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
  Popconfirm,
  Select
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { SearchOutlined, EditOutlined, CloseOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../utils/axios';
import {isEmptyObject,groupByProgramYearId,dayOfWeekToString} from '../utils';

const { Option } = Select;



const getAllProgramYear = async () => {
  try {
    const res = await api.get(`/admin/getAllProgramYear`);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};

const StudentSearchForm = () => {
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const [open, setOpen] = useState(false); // dropdown control
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const [programYears, setProgramYears] = useState([]);
  const navigate = useNavigate();




  const resetDetails = (record) => {
    const keyToReset= `${record.studentId}-${record.studentProgramYearPrimaryId}`;
    setData((prev) =>
      prev.map((item) =>
        `${item.studentId}-${item.studentProgramYearPrimaryId}` === keyToReset ? { ...item, details: null } : item
      )
    );

    setExpandedRowKeys((prevKeys) =>
      prevKeys.filter((key) => key !== keyToReset)
    );
  };

    useEffect(() => {
      const fetchData = async ()=>{
          const [data,error] = await getAllProgramYear();
          if(!error && data.length > 0)
          {
           const groupData = groupByProgramYearId(data);
            setProgramYears(groupData);
          }
      };
  
      fetchData();
    },[]);

  const programYearIdcolumns = [
    {
      title: 'Program',
      dataIndex: 'programShortName',
      key: 'programShortName',
    },
    {
      title: 'Year',
      dataIndex: 'year',
      key: 'year',
    },
    {
      title: 'Courses',
      dataIndex: 'courses',
      key: 'courses',
      render: (courses) => {
        const uniqueCourseNames = [...new Set(courses.map(c => c.courseName.trim()))];
        return (
     
            <div style={{
              maxHeight: '200px',
              overflow: 'auto',
              paddingRight: '8px'
            }}>
              <ul style={{ paddingLeft: '16px', margin: 0 }}>
                {uniqueCourseNames.map((courseName, index) => (
                  <li key={index} style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }} title={courseName.trim()}>
                    {courseName.trim()}
                  </li>
                ))}
              </ul>
            </div>
        );
      }
    },
  ];

  const expandedRowRender = (record) => (
    <Table
      columns={expandColumns}
      dataSource={record.details ?? []}
      pagination={false}
      rowKey="id"
    />
  );

  const handleRowClick = (record) => {
    const selected = {
              value: record.id,
              label: `${record.programName}(${record.year})`,
          }
     form.setFieldValue('programYearId', selected); // set value in form
    setOpen(false); // close dropdown
  };

  const handleSearch = async () => {
    try {
      const values = form.getFieldsValue();
      if(isEmptyObject(values))
        {
          messageApi.warning('Please enter at least one search criteria.');
        }else 
        {
        values.programYearId = values.programYearId? values.programYearId.value: null;  
        setLoading(true);  
        const res = await api.post('/admin/searchStudents',values);
        setLoading(false);
        if(res.data.data.length > 0)
        {
          const flattened = res.data.data.flatMap(student =>{

            
         return   student.studentProgramYears.map(program =>{
               const programDetail =  programYears.find(row => row.id === program.programYearId);
              return {
                        id: student.id,
                        studentId: student.studentId,
                        firstName: student.firstName,
                        lastName: student.lastName,
                        email: student.email,
                        photo: student.photo,
                        recordStatus: program.recordStatus,
                        mobileNo: student.mobileNo,
                        programYearId: program.programYearId,
                        enrollmentDate: programDetail.enrollmentDate,
                        studentProgramYearPrimaryId: program.id,
                        year:programDetail.year,
                        programName:programDetail.programName,
                        programShortName:programDetail.programShortName,
                        facultyName:programDetail.facultyName
                };
          });


        });

          setData(flattened);
        }else 
        {
          setData([])
          messageApi.warning('No date found!');
        }

      }
    } catch (error) {
      setLoading(false);
      messageApi.error('Failed to fetch students');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/deleteStudent/${id}`);
      messageApi.success('User deleted successfully');
      handleSearch(); // Refresh table
    } catch (error) {
      messageApi.error('Failed to delete user');
    }
  };

  const handleExpand = async (expanded, record) => {
    const key = `${record.studentId}-${record.studentProgramYearPrimaryId}`; // in the <Table /> I use studnetId as key
          if (expanded && !record.details) {
            setLoading(true);
            const details = await api.get(`/admin/getAllCoursesByStudentProgramYearId/${record.studentProgramYearPrimaryId}`);
            setLoading(false);
            if(details.data.success && details.data.data.length > 0){
              setData((prev) =>
                prev.map((item) =>
                 `${item.studentId}-${item.studentProgramYearPrimaryId}`  === key ? { ...item, details: details.data.data } : item
                )
              );

              // Add/remove key from expandedRowKeys
              setExpandedRowKeys((prevKeys) =>
                expanded
                  ? [...prevKeys, key]
                  : prevKeys.filter((k) => k !== key )
              );

            }else 
            {
              messageApi.warning('No date found!');
            }
          } else 
          {
              // Add/remove key from expandedRowKeys
              setExpandedRowKeys((prevKeys) =>
                expanded
                  ? [...prevKeys, key]
                  : prevKeys.filter((k) => k !== key )
              );

          }
  };


  const handleClear = () => {
    form.resetFields();
    setData([]);
    setExpandedRowKeys([]);
  };

  const handleEdit = async (studentId) => {
    try {
      
      navigate('/adminManager/createStudent', {
        state: {
          studentPrimaryId:studentId
        }
      });
    } catch (error) {
      message.error('Failed to load student data');
    }
  };

  // const expandDataSource = Array.from({ length: 3 }).map((_, i) => ({
  //   key: i.toString(),
  //   date: '2014-12-24 23:12:00',
  //   name: 'This is production name',
  //   upgradeNum: 'Upgraded: 56',
  // }));

  // "semesterName": "Semester 1",
  // "semesterShortName": "S1",
  // "semesterStartDate": "2025-03-02T11:00:00.000Z",
  // "semesterEndDate": "2025-06-26T12:00:00.000Z",
  // "courseName": "Cloud Computing",
  // "startTime": "19:00",
  // "endTime": "21:00",
  // "dow": 4,
  // "facultyName": "Design and Creative Technologies",
  // "year": 2025

  const expandColumns = [
    { title: 'Program', dataIndex: 'programShortName', key: 'programShortName' },
    { title: 'Start Date', dataIndex: 'semesterStartDate', key: 'semesterStartDate' },
    { title: 'End Date', dataIndex: 'semesterEndDate', key: 'semesterEndDate' },
    { title: 'Course', dataIndex: 'courseName', key: 'courseName' },
    { title: 'Semester', dataIndex: 'semesterShortName', key: 'semesterShortName' },
    { title: 'Duration', key: 'id', render: (_, record) => `${record.startTime} - ${record.endTime}` },
    { title: 'Day Of Week', key: 'id', render: (_, record) => dayOfWeekToString(record.dow) },
    { title: 'Year', dataIndex:'year', key: 'year' }
  ];

  const columns = [
    {
      title: 'Student ID',
      dataIndex: 'studentId',
      key: 'studentId',
    },
    {
      title: 'First Name',
      dataIndex: 'firstName',
      key: 'firstName',
    },
    {
      title: 'Mobile Number',
      dataIndex: 'mobileNo',
      key: 'mobileNo',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title:"Program",
      dataIndex:"programShortName",
      key:"programShortName"
    },
    {
      title:"Year",
      dataIndex:"year",
      key:"year"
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
          <Button icon={<EditOutlined />} disabled={record.recordStatus === 'I'} onClick={() => handleEdit(record.studentId)} size="small">Edit</Button>
          {/* <Button icon={<StopOutlined />} size="small" danger>Disable</Button> */}
          <Popconfirm
            title="Are you sure to delete this student?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button icon={<DeleteOutlined />} disabled={record.recordStatus === 'I'} size="small" danger>Delete</Button>
          </Popconfirm>
          <Button size="small" onClick={() => resetDetails(record)}>Reset Details</Button>
        </Space>
      )
    }
  ];

  return (
    <Card
      title={<Typography.Title level={5} style={{ margin: 0 }}>Search Student</Typography.Title>}
      bordered={true}
      style={{ marginBottom: 24 }}
      headStyle={{ backgroundColor: '#fafafa', borderBottom: '1px solid #f0f0f0' }}
    >
        {contextHolder}
      <Form
        form={form}
        layout="horizontal"
        labelCol={{ span: 9 }}
        wrapperCol={{ span: 15 }}
      >
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item name="studentId" label="Student ID">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="firstName" label="First Name">
                <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="mobileNo" label="Mobile Number">
              <Input maxLength={10} />
            </Form.Item>
          </Col>  
          <Col span={12}>
            <Form.Item name="emailAddress" label="Email">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="programYearId" label="Program Year"
            >
                <Select
                    allowClear
                    labelInValue
                    placeholder="Select a program"
                    open={open}
                    onDropdownVisibleChange={(visible) => setOpen(visible)}
                    dropdownStyle={{
                      width: '40vw',           // 📏 force dropdown wider than the select box
                      //maxHeight: 400,
                      //overflow: 'auto'
                    }}
                    //onClick={() => selectRef.current?.focus()} // Toggle dropdown on click
                    dropdownRender={() => (
                      <div style={{ padding: 8 }}>
                        <Table
                          columns={programYearIdcolumns}
                          dataSource={programYears}
                          pagination={false}
                          size="small"
                          rowKey="key"
                          scroll={{ x: 'max-content' }}
                          onRow={(record) => ({
                            onClick: () => {
                              handleRowClick(record);
                            },
                            style: { cursor: 'pointer' },
                          })}
                        />
                      </div>
                    )}
                  >
                    {programYears.map((item) => (
                      <Option key={item.id} value={item.id}>
                        {item.programName}({item.year}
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
        dataSource={data}
        //rowKey="studentId"
        rowKey={(record) => `${record.studentId}-${record.studentProgramYearPrimaryId}`}
        loading={loading}
        pagination={{ pageSize: 5 }}
        expandable={{
          expandedRowRender,
          expandedRowKeys,
          onExpand: handleExpand,
        }}
        
      />
    </Card>
  );
};

export default StudentSearchForm;