
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  X,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  CalendarDays,
  UserRound,
  Phone,
  Mail,
  BookOpen,
  Filter,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import {
  Skeleton,
  ButtonLoader,
} from "../../components/common/Loader";

import "../../styles/Admissions.css";

const initialForm = {
  applicantName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "prefer_not_to_say",
  address: "",
  guardianName: "",
  guardianPhone: "",
  education: "",
  course: "",
  batch: "",
  admissionDate: new Date().toISOString().split("T")[0],
  remarks: "",
  password: "",
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong. Please try again.";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusClass = (status) => {
  switch (status) {
    case "approved":
      return "admission-status-approved";
    case "rejected":
      return "admission-status-rejected";
    default:
      return "admission-status-pending";
  }
};

function Admissions() {
  const [admissions, setAdmissions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [approvePassword, setApprovePassword] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAdmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 10,
      };

      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (sourceFilter) params.source = sourceFilter;
      if (courseFilter) params.course = courseFilter;

      const response = await api.get("/admissions", { params });

      const data = response.data;

      setAdmissions(data.admissions || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (err) {
      setError(getErrorMessage(err));
      setAdmissions([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, sourceFilter, courseFilter]);

  const fetchCourses = useCallback(async () => {
    try {
      const response = await api.get("/courses", {
        params: { page: 1, limit: 100 },
      });

      setCourses(response.data.courses || []);
    } catch (err) {
      console.error("Courses loading error:", err);
    }
  }, []);

  const fetchBatches = useCallback(async (courseId) => {
    if (!courseId) {
      setBatches([]);
      return;
    }

    try {
      const response = await api.get("/batches", {
        params: {
          page: 1,
          limit: 100,
          course: courseId,
          status: "active",
        },
      });

      setBatches(response.data.batches || []);
    } catch (err) {
      console.error("Batches loading error:", err);
      setBatches([]);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAdmissions();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchAdmissions]);

  const showMessage = (message, type = "success") => {
    if (type === "success") {
      setSuccess(message);
      setError("");
    } else {
      setError(message);
      setSuccess("");
    }

    window.setTimeout(() => {
      setSuccess("");
      setError("");
    }, 4000);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "course" ? { batch: "" } : {}),
    }));

    if (name === "course") {
      fetchBatches(value);
    }
  };

  const openCreateModal = () => {
    setForm(initialForm);
    setBatches([]);
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setForm(initialForm);
    setBatches([]);
  };

  const handleCreateAdmission = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);

      const payload = {
        ...form,
        batch: form.batch || undefined,
        dateOfBirth: form.dateOfBirth || undefined,
        admissionDate: form.admissionDate || undefined,
      };

      await api.post("/admissions", payload);

      closeCreateModal();
      setPage(1);
      showMessage("Admission created and student account generated successfully.");

      await fetchAdmissions();
    } catch (err) {
      showMessage(getErrorMessage(err), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const openDetails = async (admission) => {
    try {
      setActionLoading(admission._id);

      const response = await api.get(`/admissions/${admission._id}`);

      setSelectedAdmission(response.data.admission);
      setShowDetailsModal(true);
    } catch (err) {
      showMessage(getErrorMessage(err), "error");
    } finally {
      setActionLoading("");
    }
  };

  const openApproveModal = (admission) => {
    setSelectedAdmission(admission);
    setApprovePassword("");
    setShowApproveModal(true);
  };

  const handleApprove = async (event) => {
    event.preventDefault();

    if (!selectedAdmission) return;

    try {
      setActionLoading(selectedAdmission._id);

      await api.patch(
        `/admissions/${selectedAdmission._id}/approve`,
        { password: approvePassword }
      );

      setShowApproveModal(false);
      setApprovePassword("");
      setSelectedAdmission(null);

      showMessage("Admission approved. Student account created successfully.");

      await fetchAdmissions();
    } catch (err) {
      showMessage(getErrorMessage(err), "error");
    } finally {
      setActionLoading("");
    }
  };

  const openRejectModal = (admission) => {
    setSelectedAdmission(admission);
    setRejectReason("");
    setShowRejectModal(true);
  };

  const handleReject = async (event) => {
    event.preventDefault();

    if (!selectedAdmission) return;

    try {
      setActionLoading(selectedAdmission._id);

      await api.patch(
        `/admissions/${selectedAdmission._id}/reject`,
        { reason: rejectReason }
      );

      setShowRejectModal(false);
      setRejectReason("");
      setSelectedAdmission(null);

      showMessage("Admission request rejected successfully.");

      await fetchAdmissions();
    } catch (err) {
      showMessage(getErrorMessage(err), "error");
    } finally {
      setActionLoading("");
    }
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="admissions-page">
      <div className="admissions-heading">
        <div>
          <span className="admissions-eyebrow">STUDENT MANAGEMENT</span>
          <h1>Admission Management</h1>
          <p>
            Manage admission applications, review requests and enroll students.
          </p>
        </div>

        <div className="admissions-heading-actions">
          <button
            className="admissions-refresh-btn"
            onClick={fetchAdmissions}
            type="button"
            title="Refresh admissions"
          >
            <RefreshCw size={17} />
          </button>

          <button
            className="admissions-primary-btn"
            onClick={openCreateModal}
            type="button"
          >
            <Plus size={18} />
            New Admission
          </button>
        </div>
      </div>

      {success && (
        <div className="admissions-alert admissions-alert-success">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {error && (
        <div className="admissions-alert admissions-alert-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="admissions-stats">
        <div className="admission-stat-card">
          <div className="admission-stat-icon">
            <GraduationCap size={21} />
          </div>
          <div>
            <span>Total Applications</span>
            <h3>{total}</h3>
          </div>
        </div>

        <div className="admission-stat-card">
          <div className="admission-stat-icon pending-icon">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Applications</span>
            <h3>
              {admissions.filter((item) => item.status === "pending").length}
            </h3>
          </div>
        </div>

        <div className="admission-stat-card">
          <div className="admission-stat-icon approved-icon">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Approved on Page</span>
            <h3>
              {admissions.filter((item) => item.status === "approved").length}
            </h3>
          </div>
        </div>

        <div className="admission-stat-card">
          <div className="admission-stat-icon rejected-icon">
            <XCircle size={21} />
          </div>
          <div>
            <span>Rejected on Page</span>
            <h3>
              {admissions.filter((item) => item.status === "rejected").length}
            </h3>
          </div>
        </div>
      </div>

      <div className="admissions-content-card">
        <div className="admissions-toolbar">
          <div className="admissions-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, email or phone..."
              value={search}
              onChange={(event) =>
                handleFilterChange(setSearch, event.target.value)
              }
            />
          </div>

          <div className="admissions-filters">
            <div className="admissions-filter">
              <Filter size={16} />
              <select
                value={statusFilter}
                onChange={(event) =>
                  handleFilterChange(setStatusFilter, event.target.value)
                }
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <select
              className="admissions-select-filter"
              value={sourceFilter}
              onChange={(event) =>
                handleFilterChange(setSourceFilter, event.target.value)
              }
            >
              <option value="">All Sources</option>
              <option value="website">Website</option>
              <option value="admin">Admin</option>
            </select>

            <select
              className="admissions-select-filter"
              value={courseFilter}
              onChange={(event) =>
                handleFilterChange(setCourseFilter, event.target.value)
              }
            >
              <option value="">All Courses</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admissions-table-wrapper">
          {loading ? (
            <div className="admissions-loading">
              <Skeleton type="table" count={6} />
            </div>
          ) : admissions.length === 0 ? (
            <div className="admissions-empty">
              <div className="admissions-empty-icon">
                <GraduationCap size={30} />
              </div>
              <h3>No admissions found</h3>
              <p>
                No admission records match your current search or filters.
              </p>
              <button
                type="button"
                className="admissions-primary-btn"
                onClick={openCreateModal}
              >
                <Plus size={17} />
                Create Admission
              </button>
            </div>
          ) : (
            <table className="admissions-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Contact</th>
                  <th>Course</th>
                  <th>Applied On</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {admissions.map((admission) => (
                  <tr key={admission._id}>
                    <td>
                      <div className="admission-applicant">
                        <div className="admission-avatar">
                          {(admission.applicantName || "A")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <strong>{admission.applicantName}</strong>
                          <span>
                            {admission.education || "Education not provided"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="admission-contact">
                        <span>{admission.email}</span>
                        <span>{admission.phone}</span>
                      </div>
                    </td>

                    <td>
                      <span className="admission-course-name">
                        {admission.course?.name || "—"}
                      </span>
                    </td>

                    <td>{formatDate(admission.createdAt)}</td>

                    <td>
                      <span className="admission-source">
                        {admission.source === "admin" ? "Admin" : "Website"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admission-status ${getStatusClass(
                          admission.status
                        )}`}
                      >
                        {admission.status}
                      </span>
                    </td>

                    <td>
                      <div className="admission-actions">
                        <button
                          type="button"
                          className="admission-action-btn view-action"
                          title="View details"
                          onClick={() => openDetails(admission)}
                          disabled={actionLoading === admission._id}
                        >
                          <Eye size={16} />
                        </button>

                        {admission.status === "pending" && (
                          <>
                            <button
                              type="button"
                              className="admission-action-btn approve-action"
                              title="Approve admission"
                              onClick={() => openApproveModal(admission)}
                            >
                              <CheckCircle size={16} />
                            </button>

                            <button
                              type="button"
                              className="admission-action-btn reject-action"
                              title="Reject admission"
                              onClick={() => openRejectModal(admission)}
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {!loading && admissions.length > 0 && (
          <div className="admissions-pagination">
            <span>
              Showing {admissions.length} of {total} applications
            </span>

            <div className="admissions-page-controls">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((previous) => previous - 1)}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span>
                Page {page} of {pages}
              </span>

              <button
                type="button"
                disabled={page >= pages}
                onClick={() => setPage((previous) => previous + 1)}
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE ADMISSION MODAL */}
      {showCreateModal && (
        <div
          className="admissions-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeCreateModal();
          }}
        >
          <div className="admissions-modal admissions-create-modal">
            <div className="admissions-modal-header">
              <div>
                <span>ADMIN ENROLLMENT</span>
                <h2>Create New Admission</h2>
                <p>Add a student directly to the institute.</p>
              </div>

              <button type="button" onClick={closeCreateModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateAdmission}>
              <div className="admissions-form-grid">
                <label>
                  Applicant Name *
                  <input
                    name="applicantName"
                    value={form.applicantName}
                    onChange={handleFormChange}
                    placeholder="Enter full name"
                    minLength={2}
                    maxLength={60}
                    required
                  />
                </label>

                <label>
                  Email Address *
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleFormChange}
                    placeholder="student@example.com"
                    required
                  />
                </label>

                <label>
                  Phone Number *
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleFormChange}
                    placeholder="Enter phone number"
                    required
                  />
                </label>

                <label>
                  Date of Birth
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={form.dateOfBirth}
                    onChange={handleFormChange}
                  />
                </label>

                <label>
                  Gender
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleFormChange}
                  >
                    <option value="prefer_not_to_say">Prefer not to say</option>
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
                    onChange={handleFormChange}
                    placeholder="e.g. Intermediate"
                  />
                </label>

                <label>
                  Guardian Name
                  <input
                    name="guardianName"
                    value={form.guardianName}
                    onChange={handleFormChange}
                    placeholder="Guardian name"
                  />
                </label>

                <label>
                  Guardian Phone
                  <input
                    type="tel"
                    name="guardianPhone"
                    value={form.guardianPhone}
                    onChange={handleFormChange}
                    placeholder="Guardian contact number"
                  />
                </label>

                <label>
                  Course *
                  <select
                    name="course"
                    value={form.course}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Select Course</option>
                    {courses
                      .filter((course) => course.status === "active")
                      .map((course) => (
                        <option key={course._id} value={course._id}>
                          {course.name} ({course.code})
                        </option>
                      ))}
                  </select>
                </label>

                <label>
                  Batch
                  <select
                    name="batch"
                    value={form.batch}
                    onChange={handleFormChange}
                    disabled={!form.course}
                  >
                    <option value="">Select Batch (Optional)</option>
                    {batches.map((batch) => (
                      <option key={batch._id} value={batch._id}>
                        {batch.name} ({batch.code})
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Admission Date
                  <input
                    type="date"
                    name="admissionDate"
                    value={form.admissionDate}
                    onChange={handleFormChange}
                  />
                </label>

                <label>
                  Student Login Password *
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleFormChange}
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                </label>

                <label className="admissions-full-width">
                  Address
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleFormChange}
                    placeholder="Enter complete address"
                    rows={2}
                  />
                </label>

                <label className="admissions-full-width">
                  Remarks
                  <textarea
                    name="remarks"
                    value={form.remarks}
                    onChange={handleFormChange}
                    placeholder="Additional notes (optional)"
                    rows={3}
                  />
                </label>
              </div>

              <div className="admissions-modal-footer">
                <button
                  type="button"
                  className="admissions-cancel-btn"
                  onClick={closeCreateModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admissions-primary-btn"
                  disabled={submitting}
                >
                  {submitting ? (
                    <ButtonLoader text="Creating..." />
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Admission
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMISSION DETAILS MODAL */}
      {showDetailsModal && selectedAdmission && (
        <div className="admissions-modal-backdrop">
          <div className="admissions-modal admissions-details-modal">
            <div className="admissions-modal-header">
              <div>
                <span>APPLICATION DETAILS</span>
                <h2>{selectedAdmission.applicantName}</h2>
                <p>Admission application information.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowDetailsModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="admissions-detail-status">
              <span
                className={`admission-status ${getStatusClass(
                  selectedAdmission.status
                )}`}
              >
                {selectedAdmission.status}
              </span>
              <span>
                Application date: {formatDate(selectedAdmission.createdAt)}
              </span>
            </div>

            <div className="admissions-detail-grid">
              <div>
                <UserRound size={17} />
                <span>Applicant</span>
                <strong>{selectedAdmission.applicantName}</strong>
              </div>

              <div>
                <Mail size={17} />
                <span>Email</span>
                <strong>{selectedAdmission.email}</strong>
              </div>

              <div>
                <Phone size={17} />
                <span>Phone</span>
                <strong>{selectedAdmission.phone}</strong>
              </div>

              <div>
                <CalendarDays size={17} />
                <span>Date of Birth</span>
                <strong>{formatDate(selectedAdmission.dateOfBirth)}</strong>
              </div>

              <div>
                <BookOpen size={17} />
                <span>Course</span>
                <strong>{selectedAdmission.course?.name || "—"}</strong>
              </div>

              <div>
                <GraduationCap size={17} />
                <span>Batch</span>
                <strong>{selectedAdmission.batch?.name || "Not assigned"}</strong>
              </div>

              <div>
                <UserRound size={17} />
                <span>Guardian</span>
                <strong>{selectedAdmission.guardianName || "—"}</strong>
              </div>

              <div>
                <Phone size={17} />
                <span>Guardian Phone</span>
                <strong>{selectedAdmission.guardianPhone || "—"}</strong>
              </div>

              <div>
                <GraduationCap size={17} />
                <span>Education</span>
                <strong>{selectedAdmission.education || "—"}</strong>
              </div>

              <div>
                <CalendarDays size={17} />
                <span>Admission Date</span>
                <strong>{formatDate(selectedAdmission.admissionDate)}</strong>
              </div>

              <div className="admissions-detail-full">
                <span>Address</span>
                <strong>{selectedAdmission.address || "—"}</strong>
              </div>

              <div className="admissions-detail-full">
                <span>Remarks</span>
                <strong>{selectedAdmission.remarks || "No remarks"}</strong>
              </div>

              {selectedAdmission.rejectionReason && (
                <div className="admissions-detail-full">
                  <span>Rejection Reason</span>
                  <strong>{selectedAdmission.rejectionReason}</strong>
                </div>
              )}

              {selectedAdmission.student && (
                <div className="admissions-detail-full">
                  <span>Generated Enrollment Number</span>
                  <strong>
                    {selectedAdmission.student.enrollmentNumber || "—"}
                  </strong>
                </div>
              )}
            </div>

            <div className="admissions-modal-footer">
              <button
                type="button"
                className="admissions-cancel-btn"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* APPROVE MODAL */}
      {showApproveModal && selectedAdmission && (
        <div className="admissions-modal-backdrop">
          <div className="admissions-modal admissions-small-modal">
            <div className="admissions-modal-header">
              <div>
                <span>APPROVE APPLICATION</span>
                <h2>Approve Admission</h2>
                <p>
                  Set a login password for {selectedAdmission.applicantName}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowApproveModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleApprove}>
              <label className="admissions-single-label">
                Student Login Password *
                <input
                  type="password"
                  value={approvePassword}
                  onChange={(event) => setApprovePassword(event.target.value)}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </label>

              <div className="admissions-modal-footer">
                <button
                  type="button"
                  className="admissions-cancel-btn"
                  onClick={() => setShowApproveModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admissions-primary-btn"
                  disabled={actionLoading === selectedAdmission._id}
                >
                  {actionLoading === selectedAdmission._id ? (
                    <ButtonLoader text="Approving..." />
                  ) : (
                    <>
                      <CheckCircle size={17} />
                      Approve
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {showRejectModal && selectedAdmission && (
        <div className="admissions-modal-backdrop">
          <div className="admissions-modal admissions-small-modal">
            <div className="admissions-modal-header">
              <div>
                <span>REJECT APPLICATION</span>
                <h2>Reject Admission</h2>
                <p>
                  Provide a reason for rejecting this application.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReject}>
              <label className="admissions-single-label">
                Rejection Reason *
                <textarea
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                  placeholder="Enter reason for rejection..."
                  rows={4}
                  maxLength={500}
                  required
                />
              </label>

              <div className="admissions-modal-footer">
                <button
                  type="button"
                  className="admissions-cancel-btn"
                  onClick={() => setShowRejectModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admissions-danger-btn"
                  disabled={actionLoading === selectedAdmission._id}
                >
                  {actionLoading === selectedAdmission._id ? (
                    <ButtonLoader text="Rejecting..." />
                  ) : (
                    <>
                      <XCircle size={17} />
                      Reject Admission
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admissions;
