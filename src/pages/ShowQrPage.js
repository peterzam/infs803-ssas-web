import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Typography } from 'antd';
const { Link } = Typography;

const GenerateQRPage = () => {
  const fullUrl = localStorage.getItem('qr_full_url');

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }}>
      <h1 style={{ marginBottom: '0px',fontSize:'50px',marginTop:'15px',color:"red" }}>Scan to Record Attendance</h1>

      <div style={{ position: 'relative', width: 500, height: 500 }}>
        <QRCodeSVG
          value={fullUrl}
          size={500}
          level="H"
          includeMargin
        />
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'white',
          padding: '8px 16px',
          borderRadius: '10px',
          fontWeight: 'bold',
          fontSize: '24px',
          color: '#000',
        }}>
          SSAS
        </div>
        <Link  href={fullUrl} target="_blank">
            {fullUrl}
        </Link>
      </div>
    </div>
  );
};

export default GenerateQRPage;
