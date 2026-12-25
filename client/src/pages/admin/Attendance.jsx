
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCheck,
  Clock3,
  Download,
  Filter,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";

import api from "../../services/api";
import { PageLoader } from "../../components/common/Loader";
import "../../styles/Attendance.css";

const today = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const statusOptions = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "leave", label: "Leave" },
];

const getList = (response, keys = []) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;

  return [];
};

function Attendance() {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedDate, setSelectedDate] = useState(today());
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loadingBatches, setLoadingBatches] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadBatches = useCallback(async () => {
    setLoadingBatches(true);
    setError("");

    try {
      const response = await api.get("/batches");
      const list = getList(response, ["batches"]);

      const activeBatches = list.filter(
        (batch) => batch.status === "active"
      );

      setBatches(activeBatches);

      setSelectedBatch((current) => {
        if (current && activeBatches.some((batch) => batch._id === current)) {
          return current;
        }

        return activeBatches[0]?._id || "";
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load batches."
      );
      setBatches([]);
      setSelectedBatch("");
    } finally {
      setLoadingBatches(false);
    }
  }, []);

  const loadAttendance = useCallback(async () => {
    if (!selectedBatch || !selectedDate) {
      setRecords([]);
      return;
    }

    setLoadingAttendance(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.get("/attendance", {
        params: {
          batchId: selectedBatch,
          date: selectedDate,
        },
      });

      const students = response.data?.records || [];

      setRecords(
        students.map((student) => ({
          ...student,
          status: student.status || "unmarked",
          remarks: student.remarks || "",
        }))
      );
    } catch (err) {
      setRecords([]);
      setError(
        err.response?.data?.message ||
          "Unable to load attendance. Please try again."
      );
    } finally {
      setLoadingAttendance(false);
    }
  }, [selectedBatch, selectedDate]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  const updateStatus = (studentId, status) => {
    setRecords((previous) =>
      previous.map((record) =>
        record.studentId === studentId
          ? { ...record, status }
          : record
      )
    );

    setSuccess("");
    setError("");
  };

  const updateRemarks = (studentId, remarks) => {
    setRecords((previous) =>
      previous.map((record) =>
        record.studentId === studentId
          ? { ...record, remarks }
          : record
      )
    );

    setSuccess("");
  };

  const markAll = (status) => {
    setRecords((previous) =>
      previous.map((record) => ({ ...record, status }))
    );

    setSuccess("");
    setError("");
  };

  const summary = useMemo(() => {
    return {
      total: records.length,
      present: records.filter((item) => item.status === "present").length,
      absent: records.filter((item) => item.status === "absent").length,
      late: records.filter((item) => item.status === "late").length,
      leave: records.filter((item) => item.status === "leave").length,
      unmarked: records.filter((item) => item.status === "unmarked").length,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        record.name?.toLowerCase().includes(searchText) ||
        record.enrollmentNumber?.toLowerCase().includes(searchText) ||
        record.email?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || record.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [records, search, statusFilter]);

  const saveAttendance = async () => {
    if (!selectedBatch || records.length === 0) return;

    if (summary.unmarked > 0) {
      setError(
        `Please mark attendance for all students. ${summary.unmarked} student(s) are still unmarked.`
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.post("/attendance", {
        batchId: selectedBatch,
        date: selectedDate,
        records: records.map((record) => ({
          studentId: record.studentId,
          status: record.status,
          remarks: record.remarks || "",
        })),
      });

      setSuccess("Attendance saved successfully.");
      await loadAttendance();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save attendance. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const exportCSV = () => {
    if (records.length === 0) return;

    const rows = [
      ["Enrollment Number", "Student Name", "Email", "Status", "Remarks"],
      ...records.map((record) => [
        record.enrollmentNumber,
        record.name,
        record.email,
        record.status,
        record.remarks,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `attendance-${selectedDate}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const refreshAttendance = async () => {
    await loadBatches();
    await loadAttendance();
  };

  const selectedBatchInfo = batches.find(
    (batch) => batch._id === selectedBatch
  );

  if (loadingBatches) {
    return <PageLoader />;
  }

  return (
    <section className="attendance-page">
      <div className="attendance-page-header">
        <div>
          <span className="attendance-eyebrow">
            ACADEMIC MANAGEMENT
          </span>
          <h1>Attendance Management</h1>
          <p>
            Track daily student attendance and manage batch records.
          </p>
        </div>

        <button
          type="button"
          className="attendance-refresh-button"
          onClick={refreshAttendance}
          disabled={loadingAttendance}
        >
          <RefreshCw
            size={16}
            className={loadingAttendance ? "attendance-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="attendance-filter-panel">
        <div className="attendance-filter-field">
          <label htmlFor="attendance-batch">Select Batch</label>

          <div className="attendance-select-wrap">
            <Users size={17} />

            <select
              id="attendance-batch"
              value={selectedBatch}
              onChange={(event) => setSelectedBatch(event.target.value)}
            >
              <option value="">Choose a batch</option>

              {batches.map((batch) => (
                <option key={batch._id} value={batch._id}>
                  {batch.name} ({batch.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="attendance-filter-field">
          <label htmlFor="attendance-date">Attendance Date</label>

          <div className="attendance-date-wrap">
            <CalendarDays size={17} />

            <input
              id="attendance-date"
              type="date"
              value={selectedDate}
              max={today()}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </div>
        </div>

        <div className="attendance-batch-detail">
          <span>SELECTED BATCH</span>
          <strong>{selectedBatchInfo?.name || "No batch selected"}</strong>
          <small>
            {selectedBatchInfo?.code || "Select an active batch"}
          </small>
        </div>
      </div>

      {error && (
        <div className="attendance-alert attendance-alert-error" role="alert">
          <X size={18} />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div
          className="attendance-alert attendance-alert-success"
          role="status"
        >
          <Check size={18} />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="attendance-summary-grid">
        <div className="attendance-summary-card total-card">
          <span className="attendance-summary-icon total">
            <Users size={21} />
          </span>
          <div>
            <span>Total Students</span>
            <strong>{summary.total}</strong>
          </div>
        </div>

        <div className="attendance-summary-card present-card">
          <span className="attendance-summary-icon present">
            <CheckCheck size={21} />
          </span>
          <div>
            <span>Present</span>
            <strong>{summary.present}</strong>
          </div>
        </div>

        <div className="attendance-summary-card absent-card">
          <span className="attendance-summary-icon absent">
            <X size={21} />
          </span>
          <div>
            <span>Absent</span>
            <strong>{summary.absent}</strong>
          </div>
        </div>

        <div className="attendance-summary-card late-card">
          <span className="attendance-summary-icon late">
            <Clock3 size={21} />
          </span>
          <div>
            <span>Late / Leave</span>
            <strong>{summary.late + summary.leave}</strong>
          </div>
        </div>
      </div>

      <div className="attendance-table-panel">
        <div className="attendance-table-heading">
          <div>
            <span className="attendance-eyebrow">DAILY REGISTER</span>
            <h2>Student Attendance</h2>
            <p>
              {selectedDate
                ? `Attendance for ${selectedDate}`
                : "Select a date to continue"}
            </p>
          </div>

          <button
            type="button"
            className="attendance-export-button"
            onClick={exportCSV}
            disabled={records.length === 0}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        <div className="attendance-toolbar">
          <div className="attendance-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search student or enrollment number..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="attendance-status-filter">
            <Filter size={17} />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by attendance status"
            >
              <option value="all">All Students</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="leave">Leave</option>
              <option value="unmarked">Unmarked</option>
            </select>
          </div>
        </div>

        <div className="attendance-quick-actions">
          <span>QUICK MARK:</span>

          <button
            type="button"
            className="quick-present"
            onClick={() => markAll("present")}
            disabled={records.length === 0}
          >
            <Check size={16} />
            All Present
          </button>

          <button
            type="button"
            className="quick-absent"
            onClick={() => markAll("absent")}
            disabled={records.length === 0}
          >
            <X size={16} />
            All Absent
          </button>
        </div>

        {loadingAttendance ? (
          <div className="attendance-loading">
            <RefreshCw size={24} className="attendance-spin" />
            <span>Loading attendance records...</span>
          </div>
        ) : !selectedBatch ? (
          <div className="attendance-empty">
            <Users size={38} />
            <h3>Select a batch</h3>
            <p>Choose a batch above to view its student attendance.</p>
          </div>
        ) : records.length === 0 ? (
          <div className="attendance-empty">
            <CalendarCheck size={38} />
            <h3>No students found</h3>
            <p>
              This batch currently has no active students assigned to it.
            </p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="attendance-empty">
            <Search size={38} />
            <h3>No matching students</h3>
            <p>Try changing your search or status filter.</p>
          </div>
        ) : (
          <div className="attendance-table-scroll">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>ENROLLMENT NO.</th>
                  <th>ATTENDANCE STATUS</th>
                  <th>REMARKS</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.studentId}>
                    <td>
                      <div className="attendance-student-cell">
                        <span className="attendance-student-avatar">
                          {(record.name || "S")
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>

                        <div>
                          <strong>{record.name || "Unnamed Student"}</strong>
                          <small>{record.email || "No email available"}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="attendance-enrollment">
                        {record.enrollmentNumber || "—"}
                      </span>
                    </td>

                    <td>
                      <div className="attendance-status-buttons">
                        {statusOptions.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            className={`attendance-status-button ${option.value} ${
                              record.status === option.value ? "selected" : ""
                            }`}
                            onClick={() =>
                              updateStatus(record.studentId, option.value)
                            }
                            aria-pressed={record.status === option.value}
                            title={option.label}
                          >
                            {record.status === option.value && (
                              <Check size={13} />
                            )}
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </td>

                    <td>
                      <input
                        className="attendance-remarks-input"
                        type="text"
                        placeholder="Add a note..."
                        maxLength={300}
                        value={record.remarks}
                        onChange={(event) =>
                          updateRemarks(record.studentId, event.target.value)
                        }
                        aria-label={`Remarks for ${record.name}`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="attendance-table-footer">
          <div className="attendance-footer-info">
            <span>
              Showing <strong>{filteredRecords.length}</strong> of{" "}
              <strong>{records.length}</strong> students
            </span>

            {summary.unmarked > 0 && (
              <strong className="attendance-unmarked-note">
                {summary.unmarked} unmarked
              </strong>
            )}
          </div>

          <button
            type="button"
            className="attendance-save-button"
            onClick={saveAttendance}
            disabled={
              saving ||
              loadingAttendance ||
              records.length === 0 ||
              summary.unmarked > 0
            }
          >
            {saving ? (
              <>
                <RefreshCw size={17} className="attendance-spin" />
                Saving...
              </>
            ) : (
              <>
                <CheckCheck size={17} />
                Save Attendance
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

export default Attendance;
