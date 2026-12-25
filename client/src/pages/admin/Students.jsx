
import { useCallback, useEffect, useState } from "react";

import {
  Users,
  Search,
  UserPlus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  X,
  User,
  Lock,
  GraduationCap,
  ShieldCheck,
  Eye,
  Pencil,
  Calendar,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  Clock,
  Layers,
} from "lucide-react";

import api from "../../services/api";
import { Skeleton, ButtonLoader } from "../../components/common/Loader";
import "../../styles/Students.css";

const getToday = () => new Date().toISOString().split("T")[0];

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  dateOfBirth: "",
  gender: "prefer_not_to_say",
  address: "",
  guardianName: "",
  guardianPhone: "",
  education: "",
  admissionDate: getToday(),
  remarks: "",
  batch: "",
};

const getDateValue = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().split("T")[0];
};

const getId = (value) => {
  if (!value) return "";
  return typeof value === "object" ? value._id || "" : value;
};

function Students() {
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [batchesLoading, setBatchesLoading] = useState(true);
  const [error, setError] = useState("");
  const [batchError, setBatchError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [selectedStudent, setSelectedStudent] = useState(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [editError, setEditError] = useState("");

  // ======================================
  // FETCH ACTIVE BATCHES
  // ======================================
  const fetchBatches = useCallback(async () => {
    try {
      setBatchesLoading(true);
      setBatchError("");

      const response = await api.get("/batches", {
        params: {
          page: 1,
          limit: 100,
          status: "active",
        },
      });

      setBatches(response.data.batches || []);
    } catch (err) {
      setBatchError(
        err.response?.data?.message || "Unable to load active batches."
      );
    } finally {
      setBatchesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  // ======================================
  // FETCH STUDENTS
  // ======================================
  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/students", {
        params: {
          page,
          limit: 10,
          search: search.trim(),
          ...(status ? { status } : {}),
        },
      });

      const data = response.data;

      setStudents(data.students || []);
      setTotal(data.total || 0);
      setPages(Math.max(data.pages || 1, 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load students."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 350);

    return () => clearTimeout(timer);
  }, [fetchStudents]);

  // ======================================
  // FORM HANDLERS
  // ======================================
  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateEditField = (e) => {
    const { name, value } = e.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openModal = () => {
    setForm({
      ...initialForm,
      admissionDate: getToday(),
    });

    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setFormError("");
  };

  // ======================================
  // CREATE STUDENT
  // ======================================
  const handleCreateStudent = async (e) => {
    e.preventDefault();

    setFormError("");
    setSuccessMessage("");

    if (form.password.length < 8) {
      setFormError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        dateOfBirth: form.dateOfBirth || null,
        batch: form.batch || null,
      };

      const response = await api.post("/students", payload);

      setModalOpen(false);
      setForm(initialForm);

      setSuccessMessage(
        `Student ${response.data.student.name} registered successfully. Enrollment ID: ${response.data.student.enrollmentNumber}`
      );

      setSearch("");
      setStatus("");
      setPage(1);

      await fetchStudents();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to register student."
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // VIEW STUDENT
  // ======================================
  const handleViewStudent = async (studentId) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setSelectedStudent(null);

    try {
      const response = await api.get(`/students/${studentId}`);

      setSelectedStudent(
        response.data.student || response.data
      );
    } catch (err) {
      setDetailOpen(false);

      setError(
        err.response?.data?.message || "Unable to load student details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  // ======================================
  // EDIT STUDENT
  // ======================================
  const handleEditStudent = async (studentId) => {
    setEditOpen(true);
    setEditLoading(true);
    setEditError("");
    setEditForm({});

    try {
      const response = await api.get(`/students/${studentId}`);

      const student = response.data.student || response.data;
      const studentUser = student.user || {};

      setSelectedStudent(student);

      setEditForm({
        name: studentUser.name || "",
        email: studentUser.email || "",
        phone: studentUser.phone || "",

        dateOfBirth: getDateValue(student.dateOfBirth),
        gender: student.gender || "prefer_not_to_say",
        address: student.address || "",

        guardianName: student.guardianName || "",
        guardianPhone: student.guardianPhone || "",

        education: student.education || "",
        admissionDate: getDateValue(student.admissionDate),
        remarks: student.remarks || "",

        batch: getId(student.batch),
      });
    } catch (err) {
      setEditError(
        err.response?.data?.message || "Unable to load student information."
      );
    } finally {
      setEditLoading(false);
    }
  };

  // ======================================
  // UPDATE STUDENT
  // ======================================
  const handleUpdateStudent = async (e) => {
    e.preventDefault();

    if (!selectedStudent?._id) return;

    setEditError("");
    setSuccessMessage("");
    setSaving(true);

    try {
      const payload = {
        name: editForm.name.trim(),
        email: editForm.email.trim().toLowerCase(),
        phone: editForm.phone.trim(),

        dateOfBirth: editForm.dateOfBirth || null,
        gender: editForm.gender,
        address: editForm.address,

        guardianName: editForm.guardianName,
        guardianPhone: editForm.guardianPhone,

        education: editForm.education,
        admissionDate: editForm.admissionDate || null,
        remarks: editForm.remarks,

        batch: editForm.batch || null,
      };

      const response = await api.put(
        `/students/${selectedStudent._id}`,
        payload
      );

      setEditOpen(false);
      setDetailOpen(false);
      setSelectedStudent(null);

      setSuccessMessage(
        response.data.message || "Student information updated successfully."
      );

      await fetchStudents();
    } catch (err) {
      setEditError(
        err.response?.data?.message || "Unable to update student."
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // CHANGE STUDENT STATUS
  // ======================================
  const handleStatusChange = async (studentId, newStatus) => {
    try {
      await api.patch(`/students/${studentId}/status`, {
        status: newStatus,
      });

      await fetchStudents();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update status."
      );
    }
  };

  // ======================================
  // HELPERS
  // ======================================
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (value) => {
    if (value === "active") return "student-status-active";
    if (value === "inactive") return "student-status-inactive";

    return "student-status-completed";
  };

  const closeDetails = () => {
    setDetailOpen(false);
    setSelectedStudent(null);
  };

  const closeEdit = () => {
    if (saving) return;

    setEditOpen(false);
    setEditError("");
  };

  const detailUser = selectedStudent?.user || {};

  const selectedBatch = batches.find(
    (batch) => batch._id === form.batch
  );

  const selectedEditBatch = batches.find(
    (batch) => batch._id === editForm.batch
  );

  // ======================================
  // UI
  // ======================================
  return (
    <div className="students-page">

      {/* PAGE HEADER */}
      <div className="students-heading">
        <div>
          <span className="students-eyebrow">
            INSTITUTE MANAGEMENT
          </span>

          <h1>Students</h1>

          <p>
            Manage student records, course assignments and batch allocation.
          </p>
        </div>

        <button
          className="students-add-btn"
          onClick={openModal}
        >
          <UserPlus size={17} />
          Add Student
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="students-success">
          <ShieldCheck size={19} />

          <span>{successMessage}</span>

          <button onClick={() => setSuccessMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <div className="students-summary">
        <div className="students-summary-icon">
          <Users size={23} />
        </div>

        <div>
          <span>Total Registered Students</span>
          <h2>{loading ? "..." : total}</h2>
        </div>
      </div>

      {/* STUDENTS TABLE */}
      <section className="students-table-section">

        <div className="students-toolbar">

          <div className="students-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search name, email, phone or enrollment..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="students-filter"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="completed">Completed</option>
          </select>

          <button
            className="students-refresh"
            onClick={fetchStudents}
            title="Refresh students"
            disabled={loading}
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {error && (
          <div className="students-error">
            <AlertCircle size={19} />

            <span>{error}</span>

            <button onClick={fetchStudents}>
              Retry
            </button>
          </div>
        )}

        <div className="students-table-wrapper">
          <table className="students-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Enrollment ID</th>
                <th>Batch</th>
                <th>Phone</th>
                <th>Admission Date</th>
                <th>Status</th>
                <th>Change Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8">
                    <Skeleton type="table" count={5} />
                  </td>
                </tr>
              ) : students.length > 0 ? (
                students.map((student) => {
                  const studentUser = student.user || {};

                  return (
                    <tr key={student._id}>

                      <td>
                        <div className="student-name-cell">
                          <div className="student-avatar">
                            {(studentUser.name || "S")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {studentUser.name || "Unknown"}
                            </strong>

                            <span>
                              {studentUser.email || "—"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="student-enrollment">
                          {student.enrollmentNumber || "—"}
                        </span>
                      </td>

                      <td>
                        {student.batch?.name || "Not assigned"}
                      </td>

                      <td>{studentUser.phone || "—"}</td>

                      <td>{formatDate(student.admissionDate)}</td>

                      <td>
                        <span
                          className={`student-status ${getStatusClass(student.status)}`}
                        >
                          {student.status}
                        </span>
                      </td>

                      <td>
                        <select
                          className="student-status-select"
                          value={student.status}
                          onChange={(e) =>
                            handleStatusChange(
                              student._id,
                              e.target.value
                            )
                          }
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>

                      <td>
                        <div className="student-row-actions">

                          <button
                            className="student-action-btn"
                            title="View student"
                            onClick={() =>
                              handleViewStudent(student._id)
                            }
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            className="student-action-btn edit"
                            title="Edit student"
                            onClick={() =>
                              handleEditStudent(student._id)
                            }
                          >
                            <Pencil size={16} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="students-empty">
                      <Users size={32} />

                      <strong>No students found</strong>

                      <span>
                        Try another search or change the status filter.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        {/* PAGINATION */}
        <div className="students-pagination">

          <span>
            Showing {students.length ? (page - 1) * 10 + 1 : 0}
            {" "}to{" "}
            {Math.min(page * 10, total)} of {total} students
          </span>

          <div>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <span>
              Page {page} of {pages}
            </span>

            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page >= pages || loading}
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>

        </div>
      </section>

      {/* ======================================
          ADD STUDENT MODAL
      ====================================== */}
      {modalOpen && (
        <div
          className="student-modal-backdrop"
          onMouseDown={closeModal}
        >
          <div
            className="student-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-modal-title"
            onMouseDown={(e) => e.stopPropagation()}
          >

            <div className="student-modal-header">
              <div>
                <span className="students-eyebrow">
                  STUDENT REGISTRATION
                </span>

                <h2 id="student-modal-title">
                  Add New Student
                </h2>

                <p>
                  Create a student record and login account.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            <form
              className="student-form"
              onSubmit={handleCreateStudent}
            >

              {formError && (
                <div className="students-error student-form-error">
                  <AlertCircle size={18} />
                  {formError}
                </div>
              )}

              {/* PERSONAL INFORMATION */}
              <div className="student-form-section">
                <h3>
                  <User size={17} />
                  Personal Information
                </h3>

                <div className="student-form-grid">

                  <label>
                    Full Name *
                    <input
                      name="name"
                      value={form.name}
                      onChange={updateField}
                      required
                      minLength={2}
                      maxLength={60}
                      placeholder="Enter full name"
                    />
                  </label>

                  <label>
                    Email Address *
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={updateField}
                      required
                      placeholder="student@example.com"
                    />
                  </label>

                  <label>
                    Phone Number *
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={updateField}
                      required
                      placeholder="Enter phone number"
                    />
                  </label>

                  <label>
                    Date of Birth
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={form.dateOfBirth}
                      onChange={updateField}
                    />
                  </label>

                  <label>
                    Gender
                    <select
                      name="gender"
                      value={form.gender}
                      onChange={updateField}
                    >
                      <option value="prefer_not_to_say">
                        Prefer not to say
                      </option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </label>

                  <label>
                    Education
                    <input
                      name="education"
                      value={form.education}
                      onChange={updateField}
                      placeholder="e.g. Class 12 / B.Tech"
                    />
                  </label>

                </div>

                <label className="student-form-full">
                  Address
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={updateField}
                    rows="2"
                    placeholder="Enter complete address"
                  />
                </label>
              </div>

              {/* GUARDIAN INFORMATION */}
              <div className="student-form-section">
                <h3>
                  <ShieldCheck size={17} />
                  Guardian Information
                </h3>

                <div className="student-form-grid">

                  <label>
                    Guardian Name
                    <input
                      name="guardianName"
                      value={form.guardianName}
                      onChange={updateField}
                      placeholder="Guardian name"
                    />
                  </label>

                  <label>
                    Guardian Phone
                    <input
                      type="tel"
                      name="guardianPhone"
                      value={form.guardianPhone}
                      onChange={updateField}
                      placeholder="Guardian phone"
                    />
                  </label>

                </div>
              </div>

              {/* LOGIN AND ADMISSION */}
              <div className="student-form-section">
                <h3>
                  <Lock size={17} />
                  Login & Admission
                </h3>

                <div className="student-form-grid">

                  <label>
                    Initial Password *
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={updateField}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Minimum 8 characters"
                    />
                  </label>

                  <label>
                    Admission Date *
                    <input
                      type="date"
                      name="admissionDate"
                      value={form.admissionDate}
                      onChange={updateField}
                      required
                    />
                  </label>

                </div>
              </div>

              {/* COURSE AND BATCH */}
              <div className="student-form-section">
                <h3>
                  <GraduationCap size={17} />
                  Course & Batch Assignment
                </h3>

                {batchError && (
                  <div className="students-error">
                    <AlertCircle size={17} />
                    {batchError}
                    <button type="button" onClick={fetchBatches}>
                      Retry
                    </button>
                  </div>
                )}

                <label className="student-form-full">
                  Assign Batch

                  <select
                    name="batch"
                    value={form.batch}
                    onChange={updateField}
                    disabled={batchesLoading}
                  >
                    <option value="">
                      {batchesLoading
                        ? "Loading batches..."
                        : "Select a batch (optional)"}
                    </option>

                    {batches.map((batch) => (
                      <option
                        key={batch._id}
                        value={batch._id}
                      >
                        {batch.name} ({batch.code}) —{" "}
                        {batch.course?.name || "Course"}
                      </option>
                    ))}
                  </select>
                </label>

                {selectedBatch && (
                  <div className="student-form-note">
                    <Layers size={17} />

                    <span>
                      Course: {selectedBatch.course?.name || "—"}
                      {" | "}
                      Batch: {selectedBatch.name}
                    </span>
                  </div>
                )}

                {!batchesLoading && batches.length === 0 && (
                  <div className="student-form-note">
                    <AlertCircle size={17} />
                    No active batches available. Create an active batch
                    first, or register this student without a batch.
                  </div>
                )}
              </div>

              {/* ADDITIONAL INFORMATION */}
              <div className="student-form-section">
                <h3>
                  <BookOpen size={17} />
                  Additional Information
                </h3>

                <label className="student-form-full">
                  Remarks
                  <textarea
                    name="remarks"
                    value={form.remarks}
                    onChange={updateField}
                    rows="2"
                    placeholder="Optional notes about this student"
                  />
                </label>
              </div>

              <div className="student-form-note">
                <ShieldCheck size={17} />
                Enrollment number will be generated automatically.
              </div>

              <div className="student-modal-actions">

                <button
                  type="button"
                  className="student-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="students-add-btn"
                  disabled={saving || batchesLoading}
                >
                  {saving ? (
                    <ButtonLoader text="Registering..." />
                  ) : (
                    <>
                      <UserPlus size={17} />
                      Register Student
                    </>
                  )}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================
          VIEW STUDENT DETAILS
      ====================================== */}
      {detailOpen && (
        <div
          className="student-modal-backdrop"
          onMouseDown={closeDetails}
        >
          <div
            className="student-modal student-details-modal"
            role="dialog"
            aria-modal="true"
            onMouseDown={(e) => e.stopPropagation()}
          >

            <div className="student-modal-header">
              <div>
                <span className="students-eyebrow">
                  STUDENT PROFILE
                </span>

                <h2>Student Details</h2>

                <p>
                  Complete student registration information.
                </p>
              </div>

              <button
                onClick={closeDetails}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            {detailLoading ? (
              <div className="student-detail-loading">
                <Skeleton type="card" count={3} />
              </div>
            ) : selectedStudent ? (
              <div className="student-details-content">

                <div className="student-profile-banner">
                  <div className="student-profile-avatar">
                    {(detailUser.name || "S")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="student-profile-heading">
                    <h3>
                      {detailUser.name || "Unknown Student"}
                    </h3>

                    <span>
                      {selectedStudent.enrollmentNumber || "No Enrollment ID"}
                    </span>
                  </div>

                  <span
                    className={`student-status ${getStatusClass(selectedStudent.status)}`}
                  >
                    {selectedStudent.status}
                  </span>
                </div>

                {/* PERSONAL DETAILS */}
                <div className="student-detail-section">
                  <h3>
                    <User size={17} />
                    Personal Information
                  </h3>

                  <div className="student-detail-grid">
                    <DetailItem
                      icon={<Mail size={16} />}
                      label="Email"
                      value={detailUser.email}
                    />

                    <DetailItem
                      icon={<Phone size={16} />}
                      label="Phone"
                      value={detailUser.phone}
                    />

                    <DetailItem
                      icon={<Calendar size={16} />}
                      label="Date of Birth"
                      value={formatDate(selectedStudent.dateOfBirth)}
                    />

                    <DetailItem
                      icon={<User size={16} />}
                      label="Gender"
                      value={selectedStudent.gender?.replaceAll("_", " ")}
                    />

                    <DetailItem
                      icon={<GraduationCap size={16} />}
                      label="Education"
                      value={selectedStudent.education}
                    />

                    <DetailItem
                      icon={<MapPin size={16} />}
                      label="Address"
                      value={selectedStudent.address}
                    />
                  </div>
                </div>

                {/* GUARDIAN DETAILS */}
                <div className="student-detail-section">
                  <h3>
                    <ShieldCheck size={17} />
                    Guardian Information
                  </h3>

                  <div className="student-detail-grid">
                    <DetailItem
                      icon={<User size={16} />}
                      label="Guardian Name"
                      value={selectedStudent.guardianName}
                    />

                    <DetailItem
                      icon={<Phone size={16} />}
                      label="Guardian Phone"
                      value={selectedStudent.guardianPhone}
                    />
                  </div>
                </div>

                {/* COURSE AND BATCH DETAILS */}
                <div className="student-detail-section">
                  <h3>
                    <BookOpen size={17} />
                    Course & Batch Information
                  </h3>

                  <div className="student-detail-grid">
                    <DetailItem
                      icon={<BookOpen size={16} />}
                      label="Course"
                      value={selectedStudent.course?.name}
                    />

                    <DetailItem
                      icon={<Layers size={16} />}
                      label="Batch"
                      value={selectedStudent.batch?.name}
                    />

                    <DetailItem
                      icon={<Layers size={16} />}
                      label="Batch Code"
                      value={selectedStudent.batch?.code}
                    />
                  </div>
                </div>

                {/* ADMISSION DETAILS */}
                <div className="student-detail-section">
                  <h3>
                    <Calendar size={17} />
                    Admission Information
                  </h3>

                  <div className="student-detail-grid">
                    <DetailItem
                      icon={<Calendar size={16} />}
                      label="Admission Date"
                      value={formatDate(selectedStudent.admissionDate)}
                    />

                    <DetailItem
                      icon={<Clock size={16} />}
                      label="Registered On"
                      value={formatDate(selectedStudent.createdAt)}
                    />
                  </div>

                  <DetailItem
                    icon={<BookOpen size={16} />}
                    label="Remarks"
                    value={selectedStudent.remarks}
                  />
                </div>

                <div className="student-modal-actions">
                  <button
                    className="student-cancel-btn"
                    onClick={closeDetails}
                  >
                    Close
                  </button>

                  <button
                    className="students-add-btn"
                    onClick={() =>
                      handleEditStudent(selectedStudent._id)
                    }
                  >
                    <Pencil size={16} />
                    Edit Student
                  </button>
                </div>

              </div>
            ) : (
              <div className="students-error">
                Student information could not be loaded.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================
          EDIT STUDENT MODAL
      ====================================== */}
      {editOpen && (
        <div
          className="student-modal-backdrop"
          onMouseDown={closeEdit}
        >
          <div
            className="student-modal"
            role="dialog"
            aria-modal="true"
            onMouseDown={(e) => e.stopPropagation()}
          >

            <div className="student-modal-header">
              <div>
                <span className="students-eyebrow">
                  STUDENT MANAGEMENT
                </span>

                <h2>Edit Student</h2>

                <p>
                  Update student details, course and batch assignment.
                </p>
              </div>

              <button
                onClick={closeEdit}
                disabled={saving}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            {editLoading ? (
              <div className="student-detail-loading">
                <Skeleton type="card" count={3} />
              </div>
            ) : (
              <form
                className="student-form"
                onSubmit={handleUpdateStudent}
              >

                {editError && (
                  <div className="students-error student-form-error">
                    <AlertCircle size={18} />
                    {editError}
                  </div>
                )}

                {/* PERSONAL INFORMATION */}
                <div className="student-form-section">
                  <h3>
                    <User size={17} />
                    Personal Information
                  </h3>

                  <div className="student-form-grid">

                    <label>
                      Full Name *
                      <input
                        name="name"
                        value={editForm.name || ""}
                        onChange={updateEditField}
                        required
                        minLength={2}
                        maxLength={60}
                      />
                    </label>

                    <label>
                      Email Address *
                      <input
                        type="email"
                        name="email"
                        value={editForm.email || ""}
                        onChange={updateEditField}
                        required
                        placeholder="student@example.com"
                      />
                    </label>

                    <label>
                      Phone Number *
                      <input
                        type="tel"
                        name="phone"
                        value={editForm.phone || ""}
                        onChange={updateEditField}
                        required
                      />
                    </label>

                    <label>
                      Date of Birth
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={editForm.dateOfBirth || ""}
                        onChange={updateEditField}
                      />
                    </label>

                    <label>
                      Gender
                      <select
                        name="gender"
                        value={editForm.gender || "prefer_not_to_say"}
                        onChange={updateEditField}
                      >
                        <option value="prefer_not_to_say">
                          Prefer not to say
                        </option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </label>

                    <label>
                      Education
                      <input
                        name="education"
                        value={editForm.education || ""}
                        onChange={updateEditField}
                      />
                    </label>

                  </div>

                  <label className="student-form-full">
                    Address
                    <textarea
                      name="address"
                      rows="2"
                      value={editForm.address || ""}
                      onChange={updateEditField}
                    />
                  </label>
                </div>

                {/* GUARDIAN INFORMATION */}
                <div className="student-form-section">
                  <h3>
                    <ShieldCheck size={17} />
                    Guardian Information
                  </h3>

                  <div className="student-form-grid">

                    <label>
                      Guardian Name
                      <input
                        name="guardianName"
                        value={editForm.guardianName || ""}
                        onChange={updateEditField}
                      />
                    </label>

                    <label>
                      Guardian Phone
                      <input
                        name="guardianPhone"
                        value={editForm.guardianPhone || ""}
                        onChange={updateEditField}
                      />
                    </label>

                  </div>
                </div>

                {/* COURSE AND BATCH */}
                <div className="student-form-section">
                  <h3>
                    <GraduationCap size={17} />
                    Course & Batch Assignment
                  </h3>

                  {batchError && (
                    <div className="students-error">
                      <AlertCircle size={17} />
                      {batchError}

                      <button
                        type="button"
                        onClick={fetchBatches}
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  <label className="student-form-full">
                    Assign Batch

                    <select
                      name="batch"
                      value={editForm.batch || ""}
                      onChange={updateEditField}
                      disabled={batchesLoading}
                    >
                      <option value="">
                        {batchesLoading
                          ? "Loading batches..."
                          : "No batch assigned"}
                      </option>

                      {batches.map((batch) => (
                        <option
                          key={batch._id}
                          value={batch._id}
                        >
                          {batch.name} ({batch.code}) —{" "}
                          {batch.course?.name || "Course"}
                        </option>
                      ))}
                    </select>
                  </label>

                  {selectedEditBatch && (
                    <div className="student-form-note">
                      <Layers size={17} />

                      <span>
                        Course: {selectedEditBatch.course?.name || "—"}
                        {" | "}
                        Batch: {selectedEditBatch.name}
                      </span>
                    </div>
                  )}
                </div>

                {/* ADMISSION AND REMARKS */}
                <div className="student-form-section">
                  <h3>
                    <BookOpen size={17} />
                    Admission & Additional Information
                  </h3>

                  <div className="student-form-grid">
                    <label>
                      Admission Date
                      <input
                        type="date"
                        name="admissionDate"
                        value={editForm.admissionDate || ""}
                        onChange={updateEditField}
                      />
                    </label>
                  </div>

                  <label className="student-form-full">
                    Remarks
                    <textarea
                      name="remarks"
                      rows="2"
                      value={editForm.remarks || ""}
                      onChange={updateEditField}
                    />
                  </label>
                </div>

                <div className="student-modal-actions">

                  <button
                    type="button"
                    className="student-cancel-btn"
                    onClick={closeEdit}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="students-add-btn"
                    disabled={saving || batchesLoading}
                  >
                    {saving ? (
                      <ButtonLoader text="Saving..." />
                    ) : (
                      <>
                        <ShieldCheck size={17} />
                        Save Changes
                      </>
                    )}
                  </button>

                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

// ======================================
// STUDENT DETAIL ITEM
// ======================================
function DetailItem({ icon, label, value }) {
  return (
    <div className="student-detail-item">
      <div className="student-detail-icon">
        {icon}
      </div>

      <div>
        <span>{label}</span>
        <strong>{value || "—"}</strong>
      </div>
    </div>
  );
}

export default Students;
