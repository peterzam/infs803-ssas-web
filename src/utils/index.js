const isHttpOrHttpsUrl = (url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (e) {
      return false;
    }
  };

  const isEmptyObject=(values)=>{
    return Object.values(values).every(v => v === undefined);
  }

  function groupByProgramYearId(rawData) {
    const grouped = [];
    const keyMap = {};
    rawData.forEach(item => {
      const key = item.id;
      if (!keyMap[key]) {
        keyMap[key] = {
          id: item.id,
          programName: item.programName,
          programShortName: item.programShortName,
          year: item.year,
          facultyName: item.facultyName,
          courses: []
        };
        grouped.push(keyMap[key]);
      }
      keyMap[key].courses.push({
        courseName: item.courseName,
        startTime: item.startTime,
        endTime: item.endTime,
        dow: item.dow,
        semesterName: item.semesterName,
        semesterShortName: item.semesterShortName,
        semesterStartDate: item.semesterStartDate,
        semesterEndDate: item.semesterEndDate,
        courseCode: item.courseCode
      });
    });
  
    return grouped;
  }

  function dayOfWeekToString(dow)
{
  switch(dow)
  {
    case 1:
      return "SUN";
    case 2:
      return "MON";
    case 3:
      return "TUE";
    case 4:
      return "WED";
    case 5:
      return "THU";
    case 6:
      return "FRI";
    case 7:
      return "SAT";
    default: return "N.A";
  }
}
  


  module.exports = { isHttpOrHttpsUrl, isEmptyObject,groupByProgramYearId, dayOfWeekToString };
  