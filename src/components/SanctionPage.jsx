import React, { useState, useEffect } from "react";

function SanctionPage() {
  const [bills, setBills] = useState([]);
  const [selectedBills, setSelectedBills] = useState([]);
  const [dvRecords, setDvRecords] = useState([]);
  const [dvNumber, setDvNumber] = useState("");
  const [dvDate, setDvDate] = useState("");

  useEffect(() => {
    const storedBills = JSON.parse(localStorage.getItem("bills")) || [];
    const storedDvs = JSON.parse(localStorage.getItem("dvRecords")) || [];
    const initializedBills = storedBills.map((bill) => ({
      ...bill,
      status: bill.status || "Pending",
    }));
    setBills(initializedBills);
    setDvRecords(storedDvs);
  }, []);

  const saveBills = (data) => {
    localStorage.setItem("bills", JSON.stringify(data));
    setBills(data);
  };

  const saveDvs = (data) => {
    localStorage.setItem("dvRecords", JSON.stringify(data));
    setDvRecords(data);
  };

  const handleSelectBill = (billNo) => {
    setSelectedBills((prev) =>
      prev.includes(billNo)
        ? prev.filter((b) => b !== billNo)
        : [...prev, billNo]
    );
  };

  const handleDvNumberChange = (e) => {
    const value = e.target.value;
    if (/^\d{0,6}$/.test(value)) {
      setDvNumber(value);
    }
  };

  const handleCreateDV = () => {
    if (!dvNumber.trim() || !dvDate.trim()) {
      alert("Enter DV Number and DV Date first!");
      return;
    }
    if (selectedBills.length === 0) {
      alert("Select at least one bill to create DV!");
      return;
    }

    const updatedBills = bills.map((bill) =>
      selectedBills.includes(bill.billNo)
        ? { ...bill, status: "Sanctioned", dvNumber, dvDate }
        : bill
    );
    saveBills(updatedBills);

    const newRecords = bills
      .filter((b) => selectedBills.includes(b.billNo))
      .flatMap((bill) =>
        bill.employees.map((emp) => ({
          dvNumber,
          dvDate,
          billNo: bill.billNo,
          billDate: bill.billDate,
          name: emp.name,
          finalAmount: emp.finalAmount,
        }))
      );

    const allDvs = [...dvRecords, ...newRecords];
    saveDvs(allDvs);

    setSelectedBills([]);
    setDvNumber("");
    setDvDate("");
    alert("✅ DV created successfully!");
  };

  const handleDeleteAllDVs = () => {
    if (dvRecords.length === 0) {
      alert("No DV records to delete!");
      return;
    }
    if (!window.confirm("Are you sure you want to delete all DV records?"))
      return;

    const updatedBills = bills.map((bill) => ({
      ...bill,
      status: "Pending",
      dvNumber: "",
      dvDate: "",
    }));

    saveBills(updatedBills);
    saveDvs([]);
    alert("🗑️ All DV records deleted and bills reset to Pending!");
  };

  const totalBillAmount = bills.reduce(
    (sum, bill) =>
      sum + bill.employees.reduce((s, e) => s + Number(e.finalAmount || 0), 0),
    0
  );

  const totalDVAmount = dvRecords.reduce(
    (sum, dv) => sum + Number(dv.finalAmount || 0),
    0
  );

  // 🌈 Enhanced styles — only visual improvements, logic untouched
  const pageStyle = {
    background: "linear-gradient(135deg, #e3f2fd, #f8f9fa)",
    minHeight: "100vh",
    padding: "30px",
    fontFamily: "Poppins, sans-serif",
  };

  const cardStyle = {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "25px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    marginBottom: "30px",
  };

  const headingStyle = {
    fontSize: "1.8em",
    color: "#0d6efd",
    fontWeight: "700",
    textAlign: "center",
    marginBottom: "20px",
    letterSpacing: "0.5px",
  };

  const thStyle = {
    border: "1px solid #dee2e6",
    padding: "10px",
    backgroundColor: "#0d6efd",
    color: "white",
    textAlign: "center",
    fontWeight: "600",
  };

  const tdStyle = {
    border: "1px solid #dee2e6",
    padding: "8px",
    textAlign: "center",
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    borderRadius: "12px",
    overflow: "hidden",
    backgroundColor: "white",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    marginBottom: "25px",
  };

  const totalRowStyle = {
    backgroundColor: "#e9ecef",
    fontWeight: "bold",
    color: "#000",
  };

  const inputStyle = {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ced4da",
    marginRight: "10px",
    width: "200px",
    outline: "none",
    transition: "0.3s",
  };

  const buttonStyle = {
    backgroundColor: "#0d6efd",
    color: "white",
    padding: "10px 20px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    transition: "0.3s",
  };

  const deleteBtnStyle = {
    ...buttonStyle,
    backgroundColor: "#dc3545",
    marginTop: "10px",
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h2 style={headingStyle}>Bills & DV Management</h2>

        {/* ✅ Bills Table */}
        {bills.length > 0 && (
          <>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Select</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Bill Date</th>
                  <th style={thStyle}>Bill No</th>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Salary</th>
                  <th style={thStyle}>Medical</th>
                  <th style={thStyle}>Insurance</th>
                  <th style={thStyle}>Final Amount</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((bill) =>
                  bill.employees.map((emp, index) => {
                    const isSelected = selectedBills.includes(bill.billNo);
                    const rowColor =
                      bill.status === "Sanctioned"
                        ? "#d1ecf1"
                        : isSelected
                        ? "#fff3cd"
                        : index % 2 === 0
                        ? "#ffffff"
                        : "#f8f9fa";

                    return (
                      <tr
                        key={`${bill.billNo}-${emp.name}`}
                        style={{ backgroundColor: rowColor }}
                      >
                        {index === 0 && (
                          <>
                            <td style={tdStyle} rowSpan={bill.employees.length}>
                              {bill.status === "Pending" ? (
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleSelectBill(bill.billNo)}
                                />
                              ) : (
                                <span style={{ color: "#6c757d" }}>—</span>
                              )}
                            </td>
                            <td
                              style={{
                                ...tdStyle,
                                color:
                                  bill.status === "Pending" ? "red" : "green",
                                fontWeight: "bold",
                              }}
                              rowSpan={bill.employees.length}
                            >
                              {bill.status}
                            </td>
                            <td style={tdStyle} rowSpan={bill.employees.length}>
                              {bill.billDate}
                            </td>
                            <td style={tdStyle} rowSpan={bill.employees.length}>
                              {bill.billNo}
                            </td>
                          </>
                        )}
                        <td style={tdStyle}>{emp.name}</td>
                        <td style={tdStyle}>{emp.salary}</td>
                        <td style={tdStyle}>{emp.medical}</td>
                        <td style={tdStyle}>{emp.insurance}</td>
                        <td
                          style={{
                            ...tdStyle,
                            fontWeight: "bold",
                            color: "#28a745",
                          }}
                        >
                          {emp.finalAmount}
                        </td>
                      </tr>
                    );
                  })
                )}
                <tr style={totalRowStyle}>
                  <td style={tdStyle} colSpan="8">
                    Total Final Amount
                  </td>
                  <td style={{ ...tdStyle, color: "#28a745" }}>
                    {totalBillAmount.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div style={{ marginBottom: "20px", textAlign: "center" }}>
              <input
                type="text"
                placeholder="Enter DV Number (6 digits max)"
                value={dvNumber}
                onChange={handleDvNumberChange}
                style={inputStyle}
                maxLength="6"
              />
              <input
                type="date"
                value={dvDate}
                onChange={(e) => setDvDate(e.target.value)}
                style={inputStyle}
              />
              <button style={buttonStyle} onClick={handleCreateDV}>
                Create DV for Selected Bills
              </button>
            </div>
          </>
        )}

        {/* ✅ DV Table */}
        {dvRecords.length > 0 && (
          <>
            <h2 style={headingStyle}>DV Records Table</h2>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>DV No</th>
                  <th style={thStyle}>DV Date</th>
                  <th style={thStyle}>Bill No</th>
                  <th style={thStyle}>Bill Date</th>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Final Amount</th>
                </tr>
              </thead>
              <tbody>
                {dvRecords.map((dv, i) => (
                  <tr
                    key={i}
                    style={{
                      backgroundColor: i % 2 === 0 ? "#ffffff" : "#f8f9fa",
                    }}
                  >
                    <td style={tdStyle}>{dv.dvNumber}</td>
                    <td style={tdStyle}>{dv.dvDate}</td>
                    <td style={tdStyle}>{dv.billNo}</td>
                    <td style={tdStyle}>{dv.billDate}</td>
                    <td style={tdStyle}>{dv.name}</td>
                    <td
                      style={{
                        ...tdStyle,
                        color: "#28a745",
                        fontWeight: "bold",
                      }}
                    >
                      {dv.finalAmount}
                    </td>
                  </tr>
                ))}
                <tr style={totalRowStyle}>
                  <td style={tdStyle} colSpan="5">
                    Total Final Amount
                  </td>
                  <td style={{ ...tdStyle, color: "#28a745" }}>
                    {totalDVAmount.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div style={{ textAlign: "center" }}>
              <button style={deleteBtnStyle} onClick={handleDeleteAllDVs}>
                Delete All DV Records
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SanctionPage;
