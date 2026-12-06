// Employee Attendance Processing System

function calculateWorkHours(attendanceData) {
  const result = {
    employeeId: attendanceData?.employeeId || "UNKNOWN",
    date: attendanceData?.date || "UNKNOWN",
    status: "processing", // complete, incomplete, invalid, error
    totalWorkingMinutes: 0,
    overtimeMinutes: 0,
    note: "",
    errorMessage: null,
  };

  console.log(
    `Processing attendance for Employee: ${result.employeeId} on ${result.date}`
  );

  try {
    // --- 1. Validate Input Existence ---
    if (!attendanceData?.checkIn || !attendanceData?.checkOut) {
      result.status = "incomplete";
      result.note = "Missing check-in or check-out time.";
      return result; // make sure to return the result object
    }

    // --- 2. Time Parsing Helper ---
    function parseTime(timeStr) {
      const parts = typeof timeStr === "string"
        ? /^([01][0-9]|2[0-3]):([0-5][0-9])$/.exec(timeStr)
        : null;

      if (!parts || parts[0] !== timeStr) {
        throw new Error(`Invalid time format: ${timeStr}`);
      }

      return Number(parts[1]) * 60 + Number(parts[2]);
    }

    const checkInMinutes = parseTime(attendanceData.checkIn);
    const checkOutMinutes = parseTime(attendanceData.checkOut);

    // --- 3. Break Calculation
    let breakDuration = 0;

    const hasBreakStart =
      typeof attendanceData.breaksStart === "string" &&
      attendanceData.breaksStart.trim() !== "";

    const hasBreakEnd =
      typeof attendanceData.breaksEnd === "string" &&
      attendanceData.breaksEnd.trim() !== "";

    if (hasBreakStart) {
      const startMins = parseTime(attendanceData.breaksStart);
      if (!hasBreakEnd) {
        breakDuration += 30;
        result.note += "Default break applied (30m). ";
      } else {
        const endMins = parseTime(attendanceData.breaksEnd);
        let duration = endMins - startMins;
        if (duration < 0)
          throw new Error("Break end time is before start time");
        breakDuration += duration;
      }
    }

    // --- 4. Total Calculation ---
    let totalMinutes = checkOutMinutes - checkInMinutes - breakDuration;

    // --- 5. Validating Total Time ---
    if (totalMinutes < 0) {
      result.status = "invalid";
      result.totalWorkingMinutes = 0;
      result.note = "Calculated working time is negative.";
    } else {
      result.totalWorkingMinutes = totalMinutes;
      result.status = "complete";

      // --- 6. Overtime Calculation ---
      // Overtime if approved AND > 8 hours (480 minutes)
      if (attendanceData.overtimeApproved && totalMinutes > 480) {
        result.overtimeMinutes = totalMinutes - 480;
        result.note += `Overtime applied: ${result.overtimeMinutes} mins.`;
      } else {
        result.overtimeMinutes = 0;
      }
    }
  } catch (error) {
    // --- Catch Block ---
    result.status = "error";
    result.errorMessage = error.message;
    result.totalWorkingMinutes = 0;
    console.error("Error processing attendance:", error.message);
  } finally {
    // --- Finally Block ---
    if (!result.note) result.note = result.errorMessage || "Processed successfully.";
    console.log(`Attendance processing finished with status: ${result.status}.`);

    console.log("--- ATTENDANCE SUMMARY ---");
    console.log(result);
    console.log("--------------------------");
  }
  return result;
}

// --- TEST RUNNER ---
function runTests() {
  console.log("\n====== TEST CASE 1: Standard Day ======");
  calculateWorkHours({
    employeeId: "EMP001",
    date: "2023-10-25",
    checkIn: "09:00",
    checkOut: "17:00", // 8 hours = 480 mins
    breaksStart: "12:00",
    breaksEnd: "12:30", // 30 mins break
    overtimeApproved: false,
  });

  console.log("\n====== TEST CASE 2: Overtime & Default Break ======");
  calculateWorkHours({
    employeeId: "EMP002",
    date: "2023-10-25",
    checkIn: "08:00",
    checkOut: "18:00", // 10 hours = 600 mins
    breaksStart: "12:00",
    breaksEnd: "", // Missing end, should default to 30 mins
    overtimeApproved: true,
  });

  console.log("\n====== TEST CASE 3: Missing Check-Out (Incomplete) ======");
  calculateWorkHours({
    employeeId: "EMP003",
    date: "2023-10-25",
    checkIn: "09:00",
  });

  console.log("\n====== TEST CASE 4: Invalid Time (Error) ======");
  calculateWorkHours({
    employeeId: "EMP004",
    date: "2023-10-25",
    checkIn: "09:00",
    checkOut: "invalid-time",
  });

  console.log("\n====== TEST CASE 5: Negative Work Time (Invalid) ======");
  calculateWorkHours({
    employeeId: "EMP005",
    date: "2023-10-25",
    checkIn: "10:00",
    checkOut: "09:00",
  });
}

if (require.main === module) {
  runTests();
}

module.exports = { calculateWorkHours };
