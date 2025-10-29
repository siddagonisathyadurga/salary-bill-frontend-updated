import React, { useState, useEffect } from "react";

function BillForm() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [allBills, setAllBills] = useState([]);
  const [billNo, setBillNo] = useState("");
  const [billDate, setBillDate] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await fetch("http://localhost:8080/api/employees");
        if (!res.ok) throw new Error("Backend not responding");
        const data = await res.json();
        setEmployees(data);
      } catch (err) {
        console.error("⚠️ Backend not running:", err);
        setEmployees([]);
        localStorage.removeItem("bills");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  useEffect(() => {
    const storedBills = JSON.parse(localStorage.getItem("bills")) || [];
    setAllBills(storedBills);
  }, []);

  const isEmployeeInBill = (personNo) =>
    allBills.some((bill) =>
      bill.employees.some((emp) => emp.personNo === personNo)
    );

  const handleCheckbox = (personNo) => {
    if (isEmployeeInBill(personNo)) {
      alert("This employee is already included in a saved bill.");
      return;
    }
    setSelectedEmployees((prev) =>
      prev.includes(personNo)
        ? prev.filter((e) => e !== personNo)
        : [...prev, personNo]
    );
  };

  const handleBillNoChange = (e) => {
    const numericInput = e.target.value.replace(/[^0-9]/g, "").slice(0, 6);
    setBillNo(numericInput);
  };

  const handleCreateBill = () => {
    if (!billNo.trim() || !billDate || selectedEmployees.length === 0) {
      alert("Enter Bill No, Bill Date, and select employees");
      return;
    }

    const selectedForBill = employees
      .filter((e) => selectedEmployees.includes(e.personNo))
      .map((e) => ({
        ...e,
        billNo,
        billDate,
        finalAmount:
          Number(e.salary || 0) +
          Number(e.medical || 0) +
          Number(e.insurance || 0),
      }));

    const newBill = { billNo, billDate, employees: selectedForBill };
    const storedBills = JSON.parse(localStorage.getItem("bills")) || [];
    const updatedBills = [...storedBills, newBill];
    localStorage.setItem("bills", JSON.stringify(updatedBills));
    setAllBills(updatedBills);
    setSelectedEmployees([]);
    setBillNo("");
    setBillDate("");
    alert("Bill added! Check the 'Bills & DV' tab to see it.");
  };

  const totalFinalAmount = employees.reduce((sum, emp) => {
    const finalAmount =
      Number(emp.salary || 0) +
      Number(emp.medical || 0) +
      Number(emp.insurance || 0);
    return sum + finalAmount;
  }, 0);

  // 🌈 Styles (unchanged)
  const pageStyle = {
    background: "linear-gradient(135deg, #f8f9fa, #e3f2fd)",
    minHeight: "100vh",
    padding: "30px",
    fontFamily: "Poppins, sans-serif",
  };

  const cardStyle = {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "25px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
  };

  const headingStyle = {
    fontSize: "1.8em",
    marginBottom: "20px",
    color: "#0d6efd",
    textAlign: "center",
    fontWeight: "700",
  };

  const thStyle = {
    border: "1px solid #dee2e6",
    padding: "12px",
    backgroundColor: "#0d6efd",
    color: "white",
    textAlign: "center",
    fontWeight: "600",
  };

  const tdStyle = {
    border: "1px solid #dee2e6",
    padding: "10px",
    textAlign: "center",
  };

  const formGroupStyle = {
    padding: "20px",
    borderRadius: "10px",
    backgroundColor: "#e9f7ef",
    marginBottom: "25px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "25px",
    flexWrap: "wrap",
    boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
  };

  const inputStyle = {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ced4da",
    marginLeft: "8px",
    width: "200px",
    outline: "none",
    transition: "0.3s",
  };

  const buttonStyle = {
    backgroundColor: "#28a745",
    color: "white",
    padding: "10px 20px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    transition: "0.3s",
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  };

  const totalRowStyle = {
    backgroundColor: "#f1f3f5",
    fontWeight: "bold",
  };

  // ✅ while fetching, show loading screen
  if (loading) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "50px",
          fontSize: "18px",
          color: "#007bff",
        }}
      >
        Loading employee data...
      </div>
    );
  }

  // ✅ backend down case (styled same as Bills & DV)
  if (!loading && employees.length === 0) {
    return (
      <div style={pageStyle}>
        <div style={cardStyle}>
          <h2 style={headingStyle}>Employee Table</h2>
          <div
            style={{
              textAlign: "center",
              padding: "40px",
              color: "#ff8800",
              fontSize: "18px",
              backgroundColor: "#f8f9fa",
              borderRadius: "10px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
            }}
          >
            ⚠️ No employees found. Please start your backend server.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h2 style={headingStyle}>Employee Table</h2>

        <div style={formGroupStyle}>
          <label>
            Bill No:
            <input
              type="text"
              value={billNo}
              onChange={handleBillNoChange}
              style={inputStyle}
              placeholder="Max 6 digits"
            />
          </label>
          <label>
            Bill Date:
            <input
              type="date"
              value={billDate}
              onChange={(e) => setBillDate(e.target.value)}
              style={inputStyle}
            />
          </label>
          <button style={buttonStyle} onClick={handleCreateBill}>
            Add Bill
          </button>
        </div>

        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Select</th>
              <th style={thStyle}>Person No</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Salary</th>
              <th style={thStyle}>Medical</th>
              <th style={thStyle}>Insurance</th>
              <th style={thStyle}>Final Amount</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => {
              const finalAmount =
                Number(emp.salary || 0) +
                Number(emp.medical || 0) +
                Number(emp.insurance || 0);
              const isInBill = isEmployeeInBill(emp.personNo);
              const isSelected = selectedEmployees.includes(emp.personNo);
              let bg = "white";
              if (isInBill) bg = "#f0f0f0";
              else if (isSelected) bg = "#fff3cd";

              return (
                <tr key={emp.personNo} style={{ backgroundColor: bg }}>
                  <td style={tdStyle}>
                    <input
                      type="checkbox"
                      checked={isSelected || isInBill}
                      disabled={isInBill}
                      onChange={() => handleCheckbox(emp.personNo)}
                    />
                  </td>
                  <td style={tdStyle}>{emp.personNo}</td>
                  <td style={tdStyle}>{emp.name}</td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>
                    {emp.salary}
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>
                    {emp.medical}
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>
                    {emp.insurance}
                  </td>
                  <td
                    style={{
                      ...tdStyle,
                      textAlign: "right",
                      fontWeight: "bold",
                      color: "#28a745",
                    }}
                  >
                    {finalAmount}
                  </td>
                </tr>
              );
            })}
            <tr style={totalRowStyle}>
              <td colSpan="6" style={{ ...tdStyle, textAlign: "right" }}>
                Total Final Amount:
              </td>
              <td
                style={{
                  ...tdStyle,
                  textAlign: "right",
                  color: "#007bff",
                  fontWeight: "bold",
                }}
              >
                {totalFinalAmount}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BillForm;
