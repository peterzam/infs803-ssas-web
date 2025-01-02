import React from 'react';
import { Typography } from 'antd';

const FooterBar = () => {
  return (
    <Typography.Text style={{ color: '#999' }}>
      © {new Date().getFullYear()} SSAS. All rights reserved.
    </Typography.Text>
  );
};

export default FooterBar;
