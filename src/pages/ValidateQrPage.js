/* eslint-disable react-hooks/exhaustive-deps */
import React,{ useState,useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { Spin } from 'antd';
import { CloseCircleOutlined } from '@ant-design/icons'; 
import { Typography } from 'antd';
import api from '../utils/axios';

const { Text } = Typography;



const validateSessionId = async (sessionId) => {
    try {
      const res = await api.post(`/attendance/validateSessionId`,{
        sessionId
      });
      return [res.data,null];
    } catch (error) {
      return [null,error]
    }
  };


  const LoadingPage=()=>{
    return <div
          style={{
            height: '100vh',               // full page height
            display: 'flex',
            justifyContent: 'center',      // horizontal center
            alignItems: 'center',          // vertical center
          }}
        >
          <Spin size="large" tip="Validating Qr..." />
        </div>;
  }
  
  /**
   * sessionId is not in the system.
   **/
  
  const InvlaidQrPage=()=>{
    return  (
        <div style={{
          height: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#d9d9d9',
          padding: '16px',
          boxSizing: 'border-box',
        }}>
             <div style={{
                 backgroundColor: '#6a8f96',
                 padding: '24px',
                 borderRadius: '12px',
                 width: '100%',
                 maxWidth: '400px',
                 textAlign: 'center',
                 display: 'flex',
                 flexDirection: 'column',
                 alignItems: 'center',
                 justifyContent: 'center',
            }}>
                <CloseCircleOutlined style={{ fontSize: '80px', color: 'red'}} />
                <Text style={{ fontSize: '20px',color: 'white' }}> Invalid QR Code</Text>
            </div>
         
        </div>
      );
  }

const ValidateQrPage = () => {
    const { sessionId } = useParams();
    const [loading,setLoading]=useState(true);
    const [isError,setError]=useState(false);
    const [isSessionIdValid,setIsSessionIdValid]=useState(false);
    const [sessionIdResult,setSessionIdResult]=useState(null);
    const navigate = useNavigate();

    useEffect(()=>{
    const fatch=async ()=>{
        setLoading(true);

        const [res,error]=await validateSessionId(sessionId);
        
        if(!error &&res && res.success){
        setIsSessionIdValid(true);
        setSessionIdResult(res);
        }else 
        {
        setIsSessionIdValid(false);
        }

        if(error) setError(true);

        setLoading(false);
        
    };

    fatch();
    },[]);

    useEffect(()=>{
        if(sessionIdResult && sessionIdResult.success){
            // move to attendance page.
            navigate('/pub/attendance', {
                state: {
                    classSessionId: sessionIdResult.data.classSessionId
                }
            });
        }
    },[sessionIdResult]);


    return (<>
        {loading?<LoadingPage />:(
            isError || !isSessionIdValid?<InvlaidQrPage />:<></>
        )
        }
    </>);
};

export default ValidateQrPage;