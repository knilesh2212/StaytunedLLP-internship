const assert = require("node:assert/strict");
const { test, beforeEach } = require("node:test");
const { processBankAccount } = require("./Banking_System/script");
const { calculateWorkHours } = require("./Employee_Attendance_System/solution");

beforeEach((context) => {
  context.mock.method(console, "log", () => {});
  context.mock.method(console, "error", () => {});
});

test("banking applies valid transactions and rejects invalid ones", () => {
  const result = processBankAccount({
    initialBalance: "100",
    transactions: [
      { type: "deposit", amount: " 50.25 " },
      { type: "withdraw", amount: 20 },
      { type: "deposit", amount: "100abc" },
      { type: "deposit", amount: Infinity },
      { type: "withdraw", amount: 200 },
    ],
  });

  assert.equal(result.finalBalance, 130.25);
  assert.equal(result.appliedTransactions.length, 2);
  assert.equal(result.rejectedTransactions.length, 3);
  assert.match(result.rejectedTransactions[2].reason, /Insufficient funds/);
});

test("banking rejects a malformed opening balance", () => {
  const result = processBankAccount({
    initialBalance: "100abc",
    transactions: [{ type: "deposit", amount: 25 }],
  });

  assert.equal(result.initialBalance, 0);
  assert.equal(result.appliedTransactions.length, 0);
  assert.match(console.error.mock.calls[0].arguments[1], /Invalid initial balance/);
});

test("attendance calculates work time and overtime with a default break", () => {
  const result = calculateWorkHours({
    checkIn: "08:00",
    checkOut: "18:00",
    breaksStart: "12:00",
    overtimeApproved: true,
  });

  assert.equal(result.status, "complete");
  assert.equal(result.totalWorkingMinutes, 570);
  assert.equal(result.overtimeMinutes, 90);
});

test("attendance reports missing times and negative shifts", () => {
  assert.equal(calculateWorkHours({ checkIn: "08:00" }).status, "incomplete");
  const result = calculateWorkHours({ checkIn: "18:00", checkOut: "08:00" });
  assert.equal(result.status, "invalid");
  assert.equal(result.totalWorkingMinutes, 0);
});

test("attendance rejects partial times and reports failure in the log", () => {
  for (const checkIn of ["09:30abc", "9:30", "24:00", "09:60", "09:30\n"]) {
    const result = calculateWorkHours({ checkIn, checkOut: "18:00" });
    assert.equal(result.status, "error");
    assert.equal(result.totalWorkingMinutes, 0);
    assert.match(result.note, /Invalid time format/);
  }

  assert.ok(console.log.mock.calls.some(({ arguments: args }) =>
    args[0] === "Attendance processing finished with status: error."
  ));
});

test("attendance validates break times even with a default break duration", () => {
  const result = calculateWorkHours({
    checkIn: "08:00",
    checkOut: "18:00",
    breaksStart: "12:00abc",
  });
  assert.equal(result.status, "error");
});
