import React from 'react';
import dashboardBg from '../../assets/dashboard_bg.webp';
import lightDashboardBg from '../../assets/BG-Ligth Mode-Admin BKPSDM.webp';
import { useAdminBkpsdmTheme } from '../utils/adminBkpsdmTheme';

const AdminBkpsdmBackground = () => {
  const { isLight } = useAdminBkpsdmTheme();

  if (isLight) {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-gradient-to-b from-[#F6FCFE] via-[#F4FAFE] to-[#F0F9FD]">
        <img
          src={lightDashboardBg}
          alt=""
          aria-hidden="true"
          width={1376}
          height={768}
          fetchPriority="high"
          className="w-full h-full object-cover object-center"
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#060D1A]">
      <img
        src={dashboardBg}
        alt=""
        aria-hidden="true"
        width={1024}
        height={571}
        fetchPriority="high"
        className="w-full h-full object-fill"
      />
    </div>
  );
};

export default AdminBkpsdmBackground;
