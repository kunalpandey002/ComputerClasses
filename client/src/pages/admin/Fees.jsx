
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Wallet,
  IndianRupee,
  CircleCheck,
  Clock3,
  Receipt,
  Plus,
  Search,
  RefreshCw,
  X,
  CreditCard,
  Download,
  Eye,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import { PageLoader } from "../../components/common/Loader";
import "../../styles/Fees.css";

const currency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const dateFormat = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getArray = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

const getStudentName = (fee) =>
  fee?.student?.user?.name || fee?.student?.name || "Unknown Student";

const getStudentId = (student) => student?._id || "";

const getCourseId = (course) => course?._id || "";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

function Fees() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [summary, setSummary] = useState({
    totalFees: 0,
    collected: 0,
    pending: 0,
    totalRecords: 0,
    paidCount: 0,
    partialCount: 0,
    pendingCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showFeeModal, setShowFeeModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const [selectedFee, setSelectedFee] = useState(null);
  const [saving, setSaving] = useState(false);

  const [feeForm, setFeeForm] = useState({
    studentId: "",
    courseId: "",
    discount: "0",
    dueDate: "",
    academicYear: "",
    remarks: "",
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    method: "cash",
    transactionId: "",
    paymentDate: new Date().toISOString().slice(0, 10),
    remarks: "",
  });

  const loadData = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const [feesResponse, summaryResponse, studentsResponse, coursesResponse] =
        await Promise.all([
          api.get("/fees"),
          api.get("/fees/summary"),
          api.get("/students"),
          api.get("/courses"),
        ]);

      setFees(getArray(feesResponse.data, "fees"));

      setSummary(
        summaryResponse.data?.summary || {
          totalFees: 0,
          collected: 0,
          pending: 0,
          totalRecords: 0,
          paidCount: 0,
          partialCount: 0,
          pendingCount: 0,
        }
      );

      setStudents(getArray(studentsResponse.data, "students"));

      setCourses(getArray(coursesResponse.data, "courses"));
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load fee records. Please try again.")
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredFees = useMemo(() => {
    const term = search.trim().toLowerCase();

    return fees.filter((fee) => {
      const matchesStatus =
        statusFilter === "all" || fee.status === statusFilter;

      const matchesSearch =
        !term ||
        getStudentName(fee).toLowerCase().includes(term) ||
        (fee.student?.enrollmentNumber || "").toLowerCase().includes(term) ||
        (fee.student?.user?.email || "").toLowerCase().includes(term) ||
        (fee.course?.name || "").toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [fees, search, statusFilter]);

  const selectedCourse = courses.find(
    (course) => getCourseId(course) === feeForm.courseId
  );

  const openCreateModal = () => {
    setFeeForm({
      studentId: "",
      courseId: "",
      discount: "0",
      dueDate: "",
      academicYear: "",
      remarks: "",
    });

    setError("");
    setShowFeeModal(true);
  };

  const openPaymentModal = (fee) => {
    setSelectedFee(fee);

    setPaymentForm({
      amount: "",
      method: "cash",
      transactionId: "",
      paymentDate: new Date().toISOString().slice(0, 10),
      remarks: "",
    });

    setError("");
    setShowPaymentModal(true);
  };

  const createFee = async (event) => {
    event.preventDefault();

    if (!feeForm.studentId) {
      setError("Please select a student.");
      return;
    }

    if (!feeForm.courseId) {
      setError("Please select a course.");
      return;
    }

    const discountAmount = Number(feeForm.discount || 0);
    const courseAmount = Number(selectedCourse?.fees || 0);

    if (discountAmount < 0 || discountAmount > courseAmount) {
      setError("Discount cannot be greater than the course fee.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await api.post("/fees", {
        studentId: feeForm.studentId,
        courseId: feeForm.courseId,
        discount: discountAmount,
        dueDate: feeForm.dueDate || undefined,
        academicYear: feeForm.academicYear,
        remarks: feeForm.remarks,
      });

      setShowFeeModal(false);

      setSuccess(
        response.data?.message || "Fee record created successfully."
      );

      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to create fee record."));
    } finally {
      setSaving(false);
    }
  };

  const addPayment = async (event) => {
    event.preventDefault();

    if (!selectedFee?._id) return;

    try {
      setSaving(true);
      setError("");

      const response = await api.post(
        `/fees/${selectedFee._id}/payments`,
        {
          amount: Number(paymentForm.amount),
          method: paymentForm.method,
          transactionId: paymentForm.transactionId,
          paymentDate: paymentForm.paymentDate,
          remarks: paymentForm.remarks,
        }
      );

      setShowPaymentModal(false);

      setSuccess(
        `Payment recorded successfully. Receipt: ${
          response.data?.receiptNumber || "Generated"
        }`
      );

      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to record payment."));
    } finally {
      setSaving(false);
    }
  };

  const viewDetails = async (fee) => {
    try {
      setError("");

      const response = await api.get(`/fees/${fee._id}`);

      setSelectedFee(response.data?.fee || fee);
      setShowDetailsModal(true);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load fee details."));
    }
  };

  const printReceipt = (fee, payment) => {
    const studentName = getStudentName(fee);
    const enrollment = fee.student?.enrollmentNumber || "—";
    const courseName = fee.course?.name || "—";

    const receiptWindow = window.open("", "_blank", "width=800,height=700");

    if (!receiptWindow) {
      setError("Please allow pop-ups to print the receipt.");
      return;
    }

    const safe = (value) =>
      String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char]);

    receiptWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Payment Receipt - ${safe(payment.receiptNumber)}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #29251f; padding: 35px; }
            .receipt { max-width: 650px; margin: auto; border: 1px solid #d9cdbb; padding: 30px; }
            h1 { margin: 0; color: #715b3d; }
            .muted { color: #766f64; }
            .line { border-top: 1px solid #ddd3c5; margin: 22px 0; }
            .row { display: flex; justify-content: space-between; gap: 20px; padding: 9px 0; }
            .amount { font-size: 25px; font-weight: bold; }
            @media print { button { display: none; } }
          </style>
        </head>
        <body>
          <div class="receipt">
            <h1>ComputerClasses</h1>
            <p class="muted">Student Fee Payment Receipt</p>
            <div class="line"></div>
            <div class="row"><strong>Receipt Number</strong><span>${safe(payment.receiptNumber)}</span></div>
            <div class="row"><strong>Student</strong><span>${safe(studentName)}</span></div>
            <div class="row"><strong>Enrollment Number</strong><span>${safe(enrollment)}</span></div>
            <div class="row"><strong>Course</strong><span>${safe(courseName)}</span></div>
            <div class="row"><strong>Payment Date</strong><span>${safe(dateFormat(payment.paymentDate))}</span></div>
            <div class="row"><strong>Payment Method</strong><span>${safe(payment.method)}</span></div>
            <div class="row"><strong>Transaction ID</strong><span>${safe(payment.transactionId || "—")}</span></div>
            <div class="line"></div>
            <div class="row amount"><span>Amount Received</span><span>${safe(currency(payment.amount))}</span></div>
            <div class="row"><strong>Total Course Fee</strong><span>${safe(currency(fee.totalAmount))}</span></div>
            <div class="row"><strong>Total Paid</strong><span>${safe(currency(fee.paidAmount))}</span></div>
            <div class="row"><strong>Remaining Balance</strong><span>${safe(currency(Math.max(fee.totalAmount - fee.paidAmount, 0)))}</span></div>
            <div class="line"></div>
            <p class="muted">This is a computer-generated receipt.</p>
            <button onclick="window.print()">Print Receipt</button>
          </div>
        </body>
      </html>
    `);

    receiptWindow.document.close();
  };

  const refresh = () => {
    setRefreshing(true);
    loadData(false);
  };

  if (loading) return <PageLoader />;

  return (
    <section className="fees-page">
      <div className="fees-heading">
        <div>
          <span className="fees-eyebrow">FINANCE MANAGEMENT</span>
          <h1>Fees &amp; Payments</h1>
          <p>Manage student fee records, installments and payment receipts.</p>
        </div>

        <div className="fees-heading-actions">
          <button className="fees-button fees-button-light" onClick={refresh}>
            <RefreshCw size={16} className={refreshing ? "fees-spin" : ""} />
            Refresh
          </button>

          <button
            className="fees-button fees-button-primary"
            onClick={openCreateModal}
          >
            <Plus size={17} />
            Create Fee
          </button>
        </div>
      </div>

      {error && (
        <div className="fees-alert fees-alert-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="fees-alert fees-alert-success">
          <CircleCheck size={17} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")} aria-label="Dismiss message">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="fees-summary-grid">
        <article className="fees-summary-card">
          <div className="fees-summary-icon">
            <Wallet size={20} />
          </div>
          <span>Total Fees</span>
          <strong>{currency(summary.totalFees)}</strong>
          <small>{summary.totalRecords || 0} fee records</small>
        </article>

        <article className="fees-summary-card">
          <div className="fees-summary-icon collected">
            <IndianRupee size={20} />
          </div>
          <span>Collected</span>
          <strong>{currency(summary.collected)}</strong>
          <small>{summary.paidCount || 0} fully paid records</small>
        </article>

        <article className="fees-summary-card">
          <div className="fees-summary-icon pending">
            <Clock3 size={20} />
          </div>
          <span>Pending Balance</span>
          <strong>{currency(summary.pending)}</strong>
          <small>
            {(summary.pendingCount || 0) + (summary.partialCount || 0)} records
            with balance
          </small>
        </article>

        <article className="fees-summary-card">
          <div className="fees-summary-icon transactions">
            <Receipt size={20} />
          </div>
          <span>Payment Records</span>
          <strong>
            {fees.reduce(
              (count, fee) => count + (fee.payments?.length || 0),
              0
            )}
          </strong>
          <small>Recorded transactions</small>
        </article>
      </div>

      <div className="fees-list-card">
        <div className="fees-list-heading">
          <div>
            <h2>Student Fee Records</h2>
            <p>Track fee status and record student payments.</p>
          </div>
          <span className="fees-record-count">
            {filteredFees.length} Records
          </span>
        </div>

        <div className="fees-toolbar">
          <div className="fees-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student, enrollment or course..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter fee status"
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="fees-table-wrap">
          <table className="fees-table">
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>COURSE</th>
                <th>TOTAL FEE</th>
                <th>PAID</th>
                <th>BALANCE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredFees.map((fee) => {
                const balance = Math.max(
                  fee.totalAmount - fee.paidAmount,
                  0
                );

                return (
                  <tr key={fee._id}>
                    <td>
                      <div className="fees-student-cell">
                        <strong>{getStudentName(fee)}</strong>
                        <small>
                          {fee.student?.enrollmentNumber || "—"}
                        </small>
                      </div>
                    </td>

                    <td>
                      <strong className="fees-course-name">
                        {fee.course?.name || "—"}
                      </strong>
                      <small className="fees-course-code">
                        {fee.course?.code || ""}
                      </small>
                    </td>

                    <td>{currency(fee.totalAmount)}</td>
                    <td className="fees-paid-value">
                      {currency(fee.paidAmount)}
                    </td>
                    <td className="fees-balance-value">
                      {currency(balance)}
                    </td>

                    <td>
                      <span className={`fees-status status-${fee.status}`}>
                        {fee.status}
                      </span>
                    </td>

                    <td>
                      <div className="fees-row-actions">
                        <button
                          className="fees-icon-button"
                          title="View details"
                          onClick={() => viewDetails(fee)}
                        >
                          <Eye size={16} />
                        </button>

                        {balance > 0 && (
                          <button
                            className="fees-icon-button fees-pay-action"
                            title="Record payment"
                            onClick={() => openPaymentModal(fee)}
                          >
                            <CreditCard size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredFees.length === 0 && (
                <tr>
                  <td colSpan="7">
                    <div className="fees-empty">
                      <Receipt size={30} />
                      <strong>No fee records found</strong>
                      <span>Create a fee record to get started.</span>
                      <button
                        className="fees-button fees-button-primary"
                        onClick={openCreateModal}
                      >
                        <Plus size={16} /> Create Fee
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showFeeModal && (
        <div
          className="fees-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowFeeModal(false);
            }
          }}
        >
          <form className="fees-modal" onSubmit={createFee}>
            <div className="fees-modal-heading">
              <div>
                <span className="fees-eyebrow">NEW FEE ENTRY</span>
                <h2>Create Student Fee</h2>
              </div>

              <button
                type="button"
                className="fees-close-button"
                onClick={() => setShowFeeModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>
              Select Student *
              <select
                required
                value={feeForm.studentId}
                onChange={(event) =>
                  setFeeForm({
                    ...feeForm,
                    studentId: event.target.value,
                  })
                }
              >
                <option value="">Choose student</option>

                {students.map((student) => (
                  <option
                    key={getStudentId(student)}
                    value={getStudentId(student)}
                  >
                    {student.user?.name || student.name || "Student"} —{" "}
                    {student.enrollmentNumber || "No enrollment"}
                  </option>
                ))}
              </select>

              {students.length === 0 && (
                <small className="fees-field-note">
                  No students were returned by the Students API.
                </small>
              )}
            </label>

            <label>
              Select Course *
              <select
                required
                value={feeForm.courseId}
                onChange={(event) =>
                  setFeeForm({
                    ...feeForm,
                    courseId: event.target.value,
                  })
                }
              >
                <option value="">Choose course</option>

                {courses.map((course) => (
                  <option
                    key={getCourseId(course)}
                    value={getCourseId(course)}
                    disabled={course.status === "inactive"}
                  >
                    {course.name} ({course.code || "No code"}) —{" "}
                    {currency(course.fees)}
                    {course.status === "inactive" ? " (Inactive)" : ""}
                  </option>
                ))}
              </select>

              {courses.length === 0 && (
                <small className="fees-field-note">
                  No courses were returned by the Courses API. Add a course
                  first.
                </small>
              )}
            </label>

            {selectedCourse && (
              <div className="fees-payment-info">
                <strong>Course Fee: {currency(selectedCourse.fees)}</strong>
                <span>
                  Payable after discount:{" "}
                  {currency(
                    Math.max(
                      Number(selectedCourse.fees || 0) -
                        Number(feeForm.discount || 0),
                      0
                    )
                  )}
                </span>
              </div>
            )}

            <label>
              Discount Amount (₹)
              <input
                type="number"
                min="0"
                max={selectedCourse ? selectedCourse.fees : undefined}
                step="0.01"
                value={feeForm.discount}
                onChange={(event) =>
                  setFeeForm({
                    ...feeForm,
                    discount: event.target.value,
                  })
                }
              />
            </label>

            <label>
              Due Date
              <input
                type="date"
                value={feeForm.dueDate}
                onChange={(event) =>
                  setFeeForm({
                    ...feeForm,
                    dueDate: event.target.value,
                  })
                }
              />
            </label>

            <label>
              Academic Year
              <input
                type="text"
                placeholder="e.g. 2026-27"
                value={feeForm.academicYear}
                onChange={(event) =>
                  setFeeForm({
                    ...feeForm,
                    academicYear: event.target.value,
                  })
                }
              />
            </label>

            <label className="fees-field-full">
              Remarks
              <textarea
                rows="3"
                value={feeForm.remarks}
                onChange={(event) =>
                  setFeeForm({
                    ...feeForm,
                    remarks: event.target.value,
                  })
                }
                placeholder="Optional notes..."
              />
            </label>

            <div className="fees-modal-actions">
              <button
                type="button"
                className="fees-button fees-button-light"
                onClick={() => setShowFeeModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="fees-button fees-button-primary"
                disabled={saving || students.length === 0 || courses.length === 0}
              >
                {saving ? "Creating..." : "Create Fee Record"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showPaymentModal && selectedFee && (
        <div
          className="fees-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowPaymentModal(false);
            }
          }}
        >
          <form className="fees-modal" onSubmit={addPayment}>
            <div className="fees-modal-heading">
              <div>
                <span className="fees-eyebrow">RECEIVE PAYMENT</span>
                <h2>Record Payment</h2>
              </div>

              <button
                type="button"
                className="fees-close-button"
                onClick={() => setShowPaymentModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="fees-payment-info">
              <strong>{getStudentName(selectedFee)}</strong>
              <span>
                Remaining balance:{" "}
                {currency(selectedFee.totalAmount - selectedFee.paidAmount)}
              </span>
            </div>

            <label>
              Payment Amount (₹) *
              <input
                type="number"
                min="0.01"
                max={selectedFee.totalAmount - selectedFee.paidAmount}
                step="0.01"
                required
                value={paymentForm.amount}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    amount: event.target.value,
                  })
                }
                placeholder="Enter amount"
              />
            </label>

            <label>
              Payment Method *
              <select
                value={paymentForm.method}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    method: event.target.value,
                  })
                }
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cheque">Cheque</option>
                <option value="card">Card</option>
              </select>
            </label>

            <label>
              Payment Date *
              <input
                type="date"
                required
                value={paymentForm.paymentDate}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    paymentDate: event.target.value,
                  })
                }
              />
            </label>

            <label>
              Transaction ID
              <input
                value={paymentForm.transactionId}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    transactionId: event.target.value,
                  })
                }
                placeholder="Optional"
              />
            </label>

            <label className="fees-field-full">
              Remarks
              <textarea
                rows="2"
                value={paymentForm.remarks}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    remarks: event.target.value,
                  })
                }
                placeholder="Optional payment note..."
              />
            </label>

            <div className="fees-modal-actions">
              <button
                type="button"
                className="fees-button fees-button-light"
                onClick={() => setShowPaymentModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="fees-button fees-button-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Payment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showDetailsModal && selectedFee && (
        <div
          className="fees-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowDetailsModal(false);
            }
          }}
        >
          <div className="fees-modal fees-details-modal">
            <div className="fees-modal-heading">
              <div>
                <span className="fees-eyebrow">FEE STATEMENT</span>
                <h2>{getStudentName(selectedFee)}</h2>
              </div>

              <button
                type="button"
                className="fees-close-button"
                onClick={() => setShowDetailsModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="fees-detail-grid">
              <div>
                <span>Course</span>
                <strong>{selectedFee.course?.name || "—"}</strong>
              </div>

              <div>
                <span>Enrollment</span>
                <strong>
                  {selectedFee.student?.enrollmentNumber || "—"}
                </strong>
              </div>

              <div>
                <span>Course Fee</span>
                <strong>{currency(selectedFee.courseFee)}</strong>
              </div>

              <div>
                <span>Discount</span>
                <strong>{currency(selectedFee.discount)}</strong>
              </div>

              <div>
                <span>Total Payable</span>
                <strong>{currency(selectedFee.totalAmount)}</strong>
              </div>

              <div>
                <span>Paid</span>
                <strong>{currency(selectedFee.paidAmount)}</strong>
              </div>

              <div>
                <span>Balance</span>
                <strong>
                  {currency(
                    Math.max(
                      selectedFee.totalAmount - selectedFee.paidAmount,
                      0
                    )
                  )}
                </strong>
              </div>

              <div>
                <span>Due Date</span>
                <strong>{dateFormat(selectedFee.dueDate)}</strong>
              </div>
            </div>

            <h3 className="fees-history-title">Payment History</h3>

            <div className="fees-history-list">
              {(selectedFee.payments || []).length === 0 ? (
                <p className="fees-history-empty">
                  No payments recorded yet.
                </p>
              ) : (
                selectedFee.payments.map((payment) => (
                  <div
                    className="fees-history-item"
                    key={payment._id || payment.receiptNumber}
                  >
                    <div>
                      <strong>{currency(payment.amount)}</strong>
                      <span>{payment.receiptNumber}</span>
                      <small>
                        {dateFormat(payment.paymentDate)} · {payment.method}
                      </small>
                    </div>

                    <button
                      className="fees-button fees-button-light"
                      onClick={() => printReceipt(selectedFee, payment)}
                      type="button"
                    >
                      <Download size={15} /> Receipt
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="fees-modal-actions">
              <button
                type="button"
                className="fees-button fees-button-light"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>

              {selectedFee.totalAmount > selectedFee.paidAmount && (
                <button
                  type="button"
                  className="fees-button fees-button-primary"
                  onClick={() => {
                    setShowDetailsModal(false);
                    openPaymentModal(selectedFee);
                  }}
                >
                  <Plus size={16} /> Add Payment
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Fees;
