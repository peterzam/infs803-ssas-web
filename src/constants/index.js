const pathToKey = {
    '/': '1',
    '/adminManager/createUser': '1-1',
    '/adminManager/searchUser': '1-2',
    '/adminManager/createStudent': '1-3',
    '/adminManager/searchStudent': '1-4',
    '/adminManager/generateQr': '1-5',
    '/reportManager/attendanceReport': '2-1',
    '/adminManager/searchProgramYearCourses': '1-6',
  };

  const pathToBreadcrumb = {
    '/': '/Dashboard',
    '/adminManager/createUser': '/Admin Manager/Create User',
    '/adminManager/searchUser': '/Admin Manager/Search User',
    '/adminManager/createStudent': '/Admin Manager/Create Student',
    '/adminManager/searchStudent': '/Admin Manager/Search Student',
    '/adminManager/generateQr': '/Admin Manager/Generate QR',
    '/adminManager/searchProgramYearCourses': '/Admin Manager/Search Program Year Courses',
    '/reportManager/attendanceReport': '/Report Manager/Attendance Report',
  };
  

module.exports = { pathToKey,pathToBreadcrumb };  