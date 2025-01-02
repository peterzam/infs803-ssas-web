import React, { useState, useRef, useEffect } from 'react';
import { Form, Input, Button, Space, message, Upload, Avatar, Modal, Row, Col, Switch, Typography, Card, Divider, DatePicker, Select,Table, Popconfirm } from 'antd';
import { UploadOutlined, CameraOutlined, SaveOutlined, CloseOutlined,PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useLocation } from 'react-router-dom';
import Webcam from 'react-webcam';
import dayjs from 'dayjs';
import api from '../utils/axios';
import { isHttpOrHttpsUrl, groupByProgramYearId,dayOfWeekToString } from '../utils';
import moment from 'moment';

const { Option } = Select;
const { Search } = Input;

const programYearIdcolumns = [
  {
    title: 'Program',
    dataIndex: 'programName',
    width: '25%',
    key: 'programName',
  },
  {
    title: 'Year',
    dataIndex: 'year',
    key: 'year',
    width: '10%',
  },
  {
    title: 'Courses',
    dataIndex: 'courses',
    key: 'courses',
    render: (courses) =>{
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
    // courses.map(row=>row.courseName).join(','),
  },
];

const getAllProgramYear = async () => {
  try {
    const res = await api.get(`/admin/getAllProgramYear`);
    return [res.data.data,null];
  } catch (error) {
    return [null,error]
  }
};


const CreateStudentForm = () => {
  const [form] = Form.useForm();
  const [previewImage, setPreviewImage] = useState(null);
  const [webcamVisible, setWebcamVisible] = useState(false);
  const webcamRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const [isExistingStudent, setIsExistingStudent] = useState(false);
  const [disabledForm, setDisabledForm] = useState(true);
  const [id, setId] = useState(null);
  const [programYears, setProgramYears] = useState([]);
  const [studentProgramYearsList, setStudentProgramYearsList] = useState([]);
  const [open, setOpen] = useState(false); // dropdown control
  const [showPopup, setShowPopup] = useState(false); // dropdown control
  const location = useLocation();
  const [programYearsLoaded, setProgramYearsLoaded] = useState(false);
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);

  const { studentPrimaryId } = location.state || {};

  const handleExpand = async (expanded, record) => {
    debugger;
          const key = record.id; // in the <Table /> I use studnetId as key
          if(!key) {
            messageApi.info("Please save or update the student first. To view details!");
            return;
          }
          if (expanded && !record.details) {
            setLoading(true);
            const details = await api.get(`/admin/getAllCoursesByStudentProgramYearId/${record.id}`);
            setLoading(false);
            if(details.data.success && details.data.data.length > 0){
              setStudentProgramYearsList((prev) =>
                prev.map((item) =>
                  item.id  === key ? { ...item, details: details.data.data } : item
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
  


    const expandedRowRender = (record) => (
      <Table
        columns={expandColumns}
        dataSource={record.details ?? []}
        pagination={false}
        rowKey="id"
      />
    );

  
  const handleDelete = async (row) => {
    //debugger;
    const {id,programYearId} = row;
    const selectedRow= studentProgramYearsList.find(f => f.programYearId === programYearId);
    if(selectedRow.id)
    {
      const updatedRow = { ...selectedRow, recordStatus: 'I' };
      setStudentProgramYearsList(studentProgramYearsList.map(r => r.id === id ? updatedRow : r));  
    }else if(selectedRow.programYearId)
    {
      setStudentProgramYearsList(studentProgramYearsList.filter(f => f.programYearId !== programYearId));  
    }
  }

  const resetDetails = (keyToReset) => {

    setStudentProgramYearsList((prev) =>
      prev.map((item) =>
        item.id === keyToReset ? { ...item, details: null } : item
      )
    );

    setExpandedRowKeys((prevKeys) =>
      prevKeys.filter((key) => key !== keyToReset)
    );
  };
  
  const handleRowClick = (record) => {
    const selected = {
              value: record.id,
              label: `${record.programName}(${record.year})`,
          }
     form.setFieldValue('programYearId', selected); // set value in form
    setOpen(false); // close dropdown
  };


  useEffect(() => {
    const fetchData = async ()=>{
        const [data,error] = await getAllProgramYear();
        if(!error && data.length > 0)
        {
         const groupData = groupByProgramYearId(data);
          setProgramYears(groupData);
          setProgramYearsLoaded(true);
        }
    };

    fetchData();
  },[]);

  const columns = [
    {
      title: 'Program',
      dataIndex: 'programName',
      key: 'programName',
    },
    {
      title: 'Year',
      dataIndex: 'year',
      key: 'year',
    }
    ,
    {
      title: 'Enrollment Date',
      dataIndex: 'enrollmentDate',
      key: 'enrollmentDate',
    },
    {
      title: 'Faculty',
      dataIndex: 'facultyName',
      key: 'facultyName',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="Are you sure to delete this user?"
            onConfirm={() => handleDelete(record)}
            okText="Yes"
            cancelText="No"
          >
            <Button icon={<DeleteOutlined />} size="small" danger>Delete</Button>
          </Popconfirm>
            <Button size="small" disabled={!record.id} onClick={() => resetDetails(record.id)}>Reset Details</Button>
        </Space>
      )
    }
  ];



  useEffect(() => {
    const fetchData = async () => {
      if (studentPrimaryId && programYearsLoaded) {
        console.log('Got data from route state:', { studentPrimaryId });
        await handleSearch(studentPrimaryId);
      } else {
        //console.warn('Missing navigation state — fallback or redirect if needed.');
      }
    };

    fetchData();
  }, [studentPrimaryId,programYearsLoaded]);// eslint-disable-line react-hooks/exhaustive-deps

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

  const handleSearch = async (studentId) => {
    try {
      const res = await api.get(`/admin/studentByStudentId/${studentId}`);
      if (res.data !== null && res.data.success === true) {
        const { studentId, firstName, lastName, email, mobileNo, sex, isLocal, dob, passport, nric, recordStatus, photo, studentProgramYears,id } = res.data.data;
        form.setFieldsValue({
          studentId,
          firstName,
          lastName,
          email,
          mobileNo,
          sex,
          isLocal,
          dob:  dayjs(dob),
          passport,
          nric,
          recordStatus: recordStatus === 'A'
          // enrollmentDate: dayjs(studentProgramYears?.[0]?.enrollmentDate)
        });


        //debugger;
        setPreviewImage(photo);
        setIsExistingStudent(true);
        setId(id);
        setDisabledForm(false);
        messageApi.success('Student data loaded');

       const studentProgramYearsData = studentProgramYears.map(row=>{
             const selected = programYears.find(row1 => row1.id === row.programYearId);
             return {
               id: row.id,
               programName: selected.programName,
               programShortName: selected.programShortName,
               enrollmentDate: moment(row.enrollmentDate,'YYYY-MM-DD').format('DD-MM-YYYY'),
               year: selected.year,
               facultyName: selected.facultyName,
               programYearId: row.programYearId,
               recordStatus: row.recordStatus,
               studentId: row.studentId
             }
        });

        setStudentProgramYearsList(studentProgramYearsData);
        //programYears
        //studentProgramYears
      } else if (res.data && res.data.success === false) {
        debugger;
        messageApi.info('Student not found. You can create a new one.');
        setDisabledForm(false);
      }
    } catch (error) {
      debugger;
      setIsExistingStudent(false);
      messageApi.warning('No student found. You can create a new student.');
      setDisabledForm(false);
    }
  };

  const addProgramYear=async(ev)=>{
          
          ev && ev.preventDefault();

          try{

            const values = await form.validateFields(['programYearId','enrollmentDate']);
            const selected = programYears.find(row => row.id === values.programYearId.value);

            if(!selected)
            {
              messageApi.warning('Please select a program year.');
              return;
            }else 
            {
              const existingProgramYear = studentProgramYearsList.find(row => row.programYearId === values.programYearId.value && row.recordStatus === 'A');
              if(existingProgramYear)
              {
                messageApi.warning('Program year already added.');
                return;
              }
            }

            setStudentProgramYearsList([...studentProgramYearsList, {
              id: null,
              programName: selected.programName,
              programShortName: selected.programShortName,
              year: selected.year,
              enrollmentDate: values.enrollmentDate.format('DD-MM-YYYY'),
              facultyName: selected.facultyName,
              programYearId: values.programYearId.value,
              recordStatus: 'A'
            }]);
            debugger;
            messageApi.success('Program year added successfully.');
            form.resetFields(['programYearId','enrollmentDate']);

          }catch(err){

          }
  }

  const handleSave = async (ev) => {
    ev && ev.preventDefault();

    const excludeFields = ['programYearId', 'enrollmentDate'];
    const allFields = form.getFieldsValue(); // Get all fields (including undefined)

    const fieldsToValidate = Object.keys(allFields).filter(
      (key) => !excludeFields.includes(key)
    );

    
    try {

      if(studentProgramYearsList.length === 0){
          messageApi.warning('Please add at least one program year.');
          return;
      }

      const values = await form.validateFields(fieldsToValidate);
      const studentProgramYearsListFinal =  studentProgramYearsList.map(row=>{
        debugger;
        //row.enrollmentDate = moment(row.enrollmentDate,'DD-MM-YYYY').format('YYYY-MM-DD');
        return {
          enrollmentDate: moment(row.enrollmentDate,'DD-MM-YYYY').format('YYYY-MM-DD'),
          programYearId: row.programYearId,
          id: row.id,
          recordStatus: row.recordStatus
        }
      })

      setLoading(true);
      const payload = {
        ...values,
        dob: values.dob.format('YYYY-MM-DD'),
        recordStatus: values.recordStatus ? 'A' : 'I',
        photo: previewImage,
        programYears: studentProgramYearsListFinal
      };
      if (isExistingStudent) {
        // if photo is not http or https, 
        // photo is already upload and no need to pass this info to backend
        // only new photo will be uploaded
        if (isHttpOrHttpsUrl(previewImage)) {
          delete payload.photo;
        }
        const resultUpdate = await api.put(`/admin/updateStudent/${id}`, payload);
        if(resultUpdate.data.success === false)
        {
          messageApi.error(`Failed to ${isExistingStudent? 'update' : 'create'} student.`);
        }else if(resultUpdate.data.success === true)
        {
          // for update photo
          resultUpdate.data.data.photo && setPreviewImage(resultUpdate.data.data.photo);
          // update program years list with id from db
          const studentProgramYearsFromDB= resultUpdate.data.data.studentProgramYears;
          const updatedStudentProgramYearsList = studentProgramYearsList.map(item => {
            const match = studentProgramYearsFromDB.find(o => o.programYearId === item.programYearId);
            return match ? { ...item, id: match.id } : item;
          });
          setStudentProgramYearsList(updatedStudentProgramYearsList);
        }
        messageApi.success('Student updated successfully');
      } else {
        const result = await api.post('/admin/createStudent', payload);
        setId(result.data.data.id);
        result.data.data.photo && setPreviewImage(result.data.data.photo);
        setIsExistingStudent(true);
        messageApi.success('Student created successfully');
      }
    } catch (err) {
      console.error(err);
      messageApi.error(`Failed to ${isExistingStudent? 'update' : 'create'} student.`);
    } finally {
      setLoading(false);
    }
  };
  

  const handleClear = () => {
    form.resetFields();
    setPreviewImage(null);
    setIsExistingStudent(false);
    setDisabledForm(true);
    setId(null);
    setStudentProgramYearsList([]);
    setShowPopup(false);
  };

  return (
    <Card
      title={<Typography.Title level={5} style={{ margin: 0 }}>Student Creation Form</Typography.Title>}
      bordered={true}
      style={{ marginBottom: 24 }}
      headStyle={{ backgroundColor: '#fafafa', borderBottom: '1px solid #f0f0f0' }}
    >
      {contextHolder}
      <Form
        form={form}
        layout="horizontal"
        //onFinish={handleSave}
        labelCol={{ span: 8 }}
        wrapperCol={{ span: 16 }}
        //validateTrigger="onSubmit"
        initialValues={{
           recordStatus: true
        }}
      >
        <Row gutter={24}>
          <Col span={19}>
            <Row gutter={24}>
                <Col span={12}>
                    <Form.Item name="studentId" label="Student ID" rules={[{ required: true, message: 'Student ID is required' }]} validateTrigger="onSubmit">
                      <Search placeholder="Enter or search ID" onSearch={handleSearch} enterButton allowClear />
                    </Form.Item>
                </Col>
                <Col span={12}>
                <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'A valid email is required' }]} validateTrigger="onSubmit">
                          <Input disabled={disabledForm} />
                        </Form.Item>

                    
                </Col>
            </Row>    
            <Row gutter={24}>
                <Col span={12}>
                <Form.Item name="firstName" label="First Name" rules={[{ required: true, message: 'First Name is required' }]} validateTrigger="onSubmit" >
                      <Input disabled={disabledForm} />
                    </Form.Item>
                    
                </Col>
                <Col span={12}>
                   <Form.Item name="lastName" label="Last Name" rules={[{ required: true, message: 'Last Name is required' }]} validateTrigger="onSubmit">
                      <Input disabled={disabledForm} />
                    </Form.Item>
                    
                </Col>
            </Row>
            <Row gutter={24}>
                <Col span={12}>
                  <Form.Item name="mobileNo" label="Mobile No" rules={[{ required: true,message: 'Mobile No is required' }]} validateTrigger="onSubmit">
                    <Input disabled={disabledForm} maxLength={10} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="sex" label="Gender" rules={[{ required: true,  message: 'Gender is required' }]} validateTrigger="onSubmit">
                      <Select disabled={disabledForm}>
                        <Option value="M">Male</Option>
                        <Option value="F">Female</Option>
                      </Select>
                    </Form.Item>
                </Col>
            </Row>
            <Row gutter={24}>
                <Col span={12}>
                    <Form.Item name="dob" label="Date of Birth" rules={[{ required: true, message: 'Date of Birth is required' }]} validateTrigger="onSubmit">
                      <DatePicker style={{ width: '100%' }} format={'DD-MM-YYYY'} disabled={disabledForm} />
                    </Form.Item>
                    
                </Col>
                <Col span={12}>
                    <Form.Item name="passport" label="Passport No" 
                    //rules={[{ required: true, message: 'Passport No is required' }]} 
                    rules={[
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (value || getFieldValue('nric')) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('Either Passport No or NRIC is required'));
                        },
                      }),
                    ]}
                    validateTrigger="onSubmit">
                      <Input disabled={disabledForm} />
                    </Form.Item>
                </Col>
            </Row>
            <Row gutter={24}>
                <Col span={12}>
                    <Form.Item name="nric" label="NRIC" 
                    //rules={[{ required: true, message: 'NRIC is required' }]} 
                    rules={[
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (value || getFieldValue('passport')) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('Either NRIC or Passport No is required'));
                        },
                      }),
                    ]}
                    validateTrigger="onSubmit">
                      <Input disabled={disabledForm} />
                    </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="recordStatus" label="Record Status" valuePropName="checked"><Switch disabled={disabledForm} checkedChildren="Active" unCheckedChildren="Inactive" />
                  </Form.Item>
                </Col>
            </Row>
          </Col>
          <Col span={1}>
            <Divider type="vertical" style={{ height: '100%' }} />
          </Col>
          <Col span={4}>
            <Form.Item label="Student Photo" labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
              <div style={{ textAlign: 'center' }}>
                <Avatar shape="square" size={150} src={previewImage || require('../assets/man-placeholder.jpeg')} style={{ marginBottom: 16 }} />
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Upload {...uploadProps} showUploadList={false} disabled={disabledForm}> <Button icon={<UploadOutlined />} block>Upload Photo</Button> </Upload>
                  <Button icon={<CameraOutlined />} onClick={() => setWebcamVisible(true)} block disabled={disabledForm}>Take Photo</Button>
                </Space>
              </div>
            </Form.Item>
          </Col>
        </Row>
        {showPopup &&(<Row gutter={24}>
        <Col span={24}>
                <Card 
                title={<Typography.Title level={5} style={{ margin: 0 }}>Select Program Years</Typography.Title>}
                bordered={true}
                style={{ marginBottom: 24 }}
                headStyle={{ backgroundColor: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                   <Row gutter={2}>
                      <Col span={20} style={{ display: 'flex', alignItems: 'left' }} >
                        <Row>
                          <Col span={24}>
                                <Form.Item  name="programYearId" label="Program Year"
                                labelCol={{ span: 4 }} // reduce this span to limit label width
                                wrapperCol={{ span: 20 }} rules={[{ required: true,message: 'Program Year is required' }]} >
                                            <Select
                                                disabled={disabledForm}
                                                labelInValue
                                                style={{ width: '45vw',alignContent: 'right' }}
                                                placeholder="Select a program"
                                                open={open}
                                                onDropdownVisibleChange={(visible) => setOpen(visible)}
                                                dropdownRender={() => (
                                                  <div style={{ padding: 8 }}>
                                                    <Table
                                                      columns={programYearIdcolumns}
                                                      dataSource={programYears}
                                                      pagination={false}
                                                      size="small"
                                                      rowKey="key"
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
                          <Col span={24}>
                                <Form.Item name="enrollmentDate" label="Enrollment Date" rules={[{ required: true,message: 'Enrollment Date is required' }]} validateTrigger="onSubmit"
                                labelCol={{ span: 4 }} // reduce this span to limit label width
                                wrapperCol={{ span: 20 }}>
                                      <DatePicker style={{ width: '45vw' }} format={'DD-MM-YYYY'} disabled={disabledForm} />
                                </Form.Item>               
                          </Col>
                        </Row>
                          
                         
                      </Col>
                      <Col span={4}   >
                          <Col span={24} style={{ paddingBottom: 8 }}>
                              <Button  disabled={disabledForm} type="primary" block icon={<SaveOutlined />} htmlType="button" onClick={(ev)=>addProgramYear(ev)} > Add </Button>
                          </Col>
                          <Col span={24}  >
                              <Button disabled={disabledForm} icon={<CloseOutlined />} block onClick={() => setShowPopup(false)} >Close</Button>
                          </Col>
                      </Col>
            </Row>    

                </Card>
           </Col>
        </Row>)}
        <Row gutter={24}>
          <Col span={24}>
          <Card 
           title={<Typography.Title level={5} style={{ margin: 0 }}>Program Years</Typography.Title>}
           bordered={true} 
           style={{ marginBottom: 24 }}   
           extra={<Button icon={<PlusOutlined />} onClick={() => setShowPopup(true)} disabled={disabledForm}>Add Program Year</Button>}
           headStyle={{ backgroundColor: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
            <Table
            columns={columns}
             rowKey="id"
            dataSource={studentProgramYearsList.filter(row => row.recordStatus !== 'I')}
            expandable={{
              expandedRowRender,
              rowExpandable: record => record.id, 
              expandedRowKeys,
              onExpand: handleExpand,
            }}
            loading={loading}
            pagination={{ pageSize: 5 }}
          />
          </Card>
          </Col>
        </Row>

        <Divider style={{ marginTop: 10, marginBottom: 10 }} />
        <Row justify="center" style={{ marginBottom: -15 }}>
          <Space>
            <Button type="primary" icon={<SaveOutlined />} htmlType="button" onClick={(ev)=>handleSave(ev)} loading={loading}>{isExistingStudent ? 'Update' : 'Create'} </Button>
            <Button icon={<CloseOutlined />} onClick={handleClear} disabled={disabledForm}>Clear</Button>
          </Space>
        </Row>

        <Modal title="Capture Photo" open={webcamVisible} onOk={handleCapture} onCancel={() => setWebcamVisible(false)} okText="Capture">
          <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" width="100%" />
        </Modal>
      </Form>
    </Card>
  );
};

export default CreateStudentForm;
