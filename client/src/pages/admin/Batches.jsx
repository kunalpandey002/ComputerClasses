
import { useCallback, useEffect, useState } from "react";
import {
  Layers,
  Search,
  Plus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  X,
  Eye,
  Pencil,
  Clock,
  CalendarDays,
  Users,
  BookOpen,
  CheckCircle2,
  IndianRupee,
} from "lucide-react";

import api from "../../services/api";
import { Skeleton, ButtonLoader } from "../../components/common/Loader";
import "../../styles/Batches.css";

const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const initialForm = {
  name: "",
  code: "",
  course: "",
  startDate: "",
  endDate: "",
  daysOfWeek: [],
  startTime: "",
  endTime: "",
  maxStudents: "30",
  description: "",
};

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(time) {
  if (!time) return "—";

  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getDateInputValue(date) {
  if (!date) return "";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Batches() {
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [courseFilter, setCourseFilter] = useState("");

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingBatchId, setEditingBatchId] = useState("");

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [statusUpdating, setStatusUpdating] = useState("");

  const fetchCourses = useCallback(async () => {
    try {
      setCoursesLoading(true);

      const response = await api.get("/courses", {
        params: { page: 1, limit: 100 },
      });

      setCourses(response.data.courses || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load courses for batches."
      );
    } finally {
      setCoursesLoading(false);
    }
  }, []);

  const fetchBatches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/batches", {
        params: {
          page,
          limit: 10,
          search: search.trim(),
          ...(status ? { status } : {}),
          ...(courseFilter ? { course: courseFilter } : {}),
        },
      });

      setBatches(response.data.batches || []);
      setTotal(response.data.total || 0);
      setPages(Math.max(response.data.pages || 1, 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load batches. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, courseFilter]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    const timer = setTimeout(fetchBatches, 350);
    return () => clearTimeout(timer);
  }, [fetchBatches]);

  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const toggleDay = (day) => {
    setForm((previous) => ({
      ...previous,
      daysOfWeek: previous.daysOfWeek.includes(day)
        ? previous.daysOfWeek.filter((item) => item !== day)
        : [...previous.daysOfWeek, day],
    }));
  };

  const openCreateModal = () => {
    setModalMode("create");
    setEditingBatchId("");
    setForm(initialForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = async (batchId) => {
    setModalMode("edit");
    setEditingBatchId(batchId);
    setForm(initialForm);
    setFormError("");
    setModalOpen(true);

    try {
      const response = await api.get(`/batches/${batchId}`);
      const batch = response.data.batch;

      setForm({
        name: batch.name || "",
        code: batch.code || "",
        course: batch.course?._id || batch.course || "",
        startDate: getDateInputValue(batch.startDate),
        endDate: getDateInputValue(batch.endDate),
        daysOfWeek: batch.daysOfWeek || [],
        startTime: batch.startTime || "",
        endTime: batch.endTime || "",
        maxStudents: String(batch.maxStudents ?? 30),
        description: batch.description || "",
      });
    } catch (err) {
      setModalOpen(false);
      setError(
        err.response?.data?.message || "Unable to load batch details."
      );
    }
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setFormError("");
    setEditingBatchId("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMessage("");

    if (
      !form.name.trim() ||
      !form.code.trim() ||
      !form.course ||
      !form.startDate ||
      !form.endDate ||
      !form.startTime ||
      !form.endTime ||
      !form.maxStudents
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (new Date(form.endDate) <= new Date(form.startDate)) {
      setFormError("End date must be after start date.");
      return;
    }

    if (form.startTime >= form.endTime) {
      setFormError("End time must be later than start time.");
      return;
    }

    const capacity = Number(form.maxStudents);

    if (!Number.isInteger(capacity) || capacity < 1) {
      setFormError("Maximum students must be a positive whole number.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      course: form.course,
      startDate: form.startDate,
      endDate: form.endDate,
      daysOfWeek: form.daysOfWeek,
      startTime: form.startTime,
      endTime: form.endTime,
      maxStudents: capacity,
      description: form.description.trim(),
    };

    try {
      setSaving(true);

      if (modalMode === "create") {
        const response = await api.post("/batches", payload);
        setSuccessMessage(
          response.data.message || "Batch created successfully."
        );
      } else {
        const response = await api.put(
          `/batches/${editingBatchId}`,
          payload
        );
        setSuccessMessage(
          response.data.message || "Batch updated successfully."
        );
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingBatchId("");
      setPage(1);

      if (page === 1) {
        fetchBatches();
      }
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to save batch. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleViewBatch = async (batchId) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setSelectedBatch(null);

    try {
      const response = await api.get(`/batches/${batchId}`);
      setSelectedBatch(response.data.batch);
    } catch (err) {
      setDetailOpen(false);
      setError(
        err.response?.data?.message || "Unable to load batch details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusChange = async (batch) => {
    const statusOptions = ["active", "inactive", "completed"];
    const nextStatus =
      batch.status === "active"
        ? "inactive"
        : batch.status === "inactive"
          ? "active"
          : null;

    if (!nextStatus || !statusOptions.includes(nextStatus)) return;

    try {
      setStatusUpdating(batch._id);
      setError("");
      setSuccessMessage("");

      const response = await api.patch(`/batches/${batch._id}/status`, {
        status: nextStatus,
      });

      setSuccessMessage(
        response.data.message || `Batch marked ${nextStatus} successfully.`
      );

      fetchBatches();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update batch status."
      );
    } finally {
      setStatusUpdating("");
    }
  };

  const getStatusClass = (value) => {
    if (value === "active") return "batch-status-active";
    if (value === "completed") return "batch-status-completed";
    return "batch-status-inactive";
  };

  const startItem = total === 0 ? 0 : (page - 1) * 10 + 1;
  const endItem = Math.min(page * 10, total);

  return (
    <section className="batches-page">
      <div className="batches-heading">
        <div>
          <span className="batches-eyebrow">ACADEMIC MANAGEMENT</span>
          <h1>Batch Management</h1>
          <p>Create, organise and manage course batches and class schedules.</p>
        </div>

        <button className="batches-primary-btn" onClick={openCreateModal}>
          <Plus size={18} />
          <span>Add New Batch</span>
        </button>
      </div>

      {successMessage && (
        <div className="batches-alert batches-alert-success">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="batches-alert batches-alert-error">
          <AlertCircle size={18} />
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

      <div className="batches-summary">
        <div className="batches-summary-icon">
          <Layers size={22} />
        </div>
        <div>
          <span>Total Batches</span>
          <strong>{loading ? "—" : total}</strong>
        </div>
      </div>

      <div className="batches-toolbar">
        <div className="batches-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search by batch name or code..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <select
          className="batches-filter"
          value={courseFilter}
          onChange={(e) => {
            setCourseFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Courses</option>
          {courses.map((course) => (
            <option key={course._id} value={course._id}>
              {course.name}
            </option>
          ))}
        </select>

        <select
          className="batches-filter"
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
          className="batches-refresh-btn"
          type="button"
          onClick={() => {
            fetchBatches();
            fetchCourses();
          }}
          disabled={loading}
          title="Refresh batches"
        >
          <RefreshCw
            size={17}
            className={loading ? "batches-spinning" : ""}
          />
        </button>
      </div>

      <div className="batches-table-card">
        <div className="batches-table-heading">
          <div>
            <h2>All Batches</h2>
            <p>Manage batch schedules, course allocation and capacity.</p>
          </div>
          <span className="batches-count">{total} Records</span>
        </div>

        {loading || coursesLoading ? (
          <div className="batches-loading">
            <Skeleton type="card" count={3} />
          </div>
        ) : batches.length === 0 ? (
          <div className="batches-empty">
            <div className="batches-empty-icon">
              <Layers size={28} />
            </div>
            <h3>No batches found</h3>
            <p>
              {search || status || courseFilter
                ? "Try changing your search or filters."
                : "Start by creating your first batch."}
            </p>
            {!search && !status && !courseFilter && (
              <button
                className="batches-primary-btn"
                onClick={openCreateModal}
              >
                <Plus size={17} />
                Add Batch
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="batches-table-wrap">
              <table className="batches-table">
                <thead>
                  <tr>
                    <th>Batch</th>
                    <th>Course</th>
                    <th>Schedule</th>
                    <th>Duration</th>
                    <th>Students</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {batches.map((batch) => (
                    <tr key={batch._id}>
                      <td>
                        <div className="batches-name-cell">
                          <div className="batches-row-icon">
                            <Layers size={18} />
                          </div>
                          <div>
                            <strong>{batch.name}</strong>
                            <span>{batch.code}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="batches-course-cell">
                          <strong>{batch.course?.name || "—"}</strong>
                          <span>{batch.course?.code || ""}</span>
                        </div>
                      </td>

                      <td>
                        <div className="batches-schedule-cell">
                          <strong>
                            {formatTime(batch.startTime)} –{" "}
                            {formatTime(batch.endTime)}
                          </strong>
                          <span>
                            {batch.daysOfWeek?.length
                              ? batch.daysOfWeek
                                  .map((day) => day.slice(0, 3))
                                  .join(", ")
                              : "Days not set"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="batches-date-cell">
                          <strong>{formatDate(batch.startDate)}</strong>
                          <span>to {formatDate(batch.endDate)}</span>
                        </div>
                      </td>

                      <td>
                        <div className="batches-capacity">
                          <strong>
                            {batch.enrolledStudents || 0}/{batch.maxStudents}
                          </strong>
                          <span>Enrolled</span>
                        </div>
                      </td>

                      <td>
                        <button
                          type="button"
                          className={`batches-status ${getStatusClass(batch.status)}`}
                          onClick={() => handleStatusChange(batch)}
                          disabled={
                            statusUpdating === batch._id ||
                            batch.status === "completed"
                          }
                          title={
                            batch.status === "completed"
                              ? "Completed batches cannot be toggled"
                              : "Click to change status"
                          }
                        >
                          {statusUpdating === batch._id ? (
                            "Updating..."
                          ) : (
                            <>
                              <span />
                              {batch.status}
                            </>
                          )}
                        </button>
                      </td>

                      <td>
                        <div className="batches-actions">
                          <button
                            type="button"
                            title="View batch"
                            onClick={() => handleViewBatch(batch._id)}
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            type="button"
                            title="Edit batch"
                            onClick={() => openEditModal(batch._id)}
                          >
                            <Pencil size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="batches-pagination">
              <span>
                Showing <strong>{startItem}-{endItem}</strong> of{" "}
                <strong>{total}</strong> batches
              </span>

              <div className="batches-page-controls">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span>
                  Page <strong>{page}</strong> of <strong>{pages}</strong>
                </span>

                <button
                  type="button"
                  disabled={page >= pages}
                  onClick={() => setPage((current) => current + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Batch Modal */}
      {modalOpen && (
        <div className="batches-modal-backdrop" onMouseDown={closeModal}>
          <div
            className="batches-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="batches-modal-header">
              <div>
                <span>BATCH CONFIGURATION</span>
                <h2>
                  {modalMode === "create" ? "Create New Batch" : "Edit Batch"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {formError && (
                <div className="batches-form-error">
                  <AlertCircle size={17} />
                  {formError}
                </div>
              )}

              <div className="batches-form-grid">
                <label className="batches-field batches-field-full">
                  <span>Batch Name *</span>
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="e.g. Full Stack - Morning Batch"
                    maxLength={100}
                    required
                  />
                </label>

                <label className="batches-field">
                  <span>Batch Code *</span>
                  <input
                    name="code"
                    value={form.code}
                    onChange={updateField}
                    placeholder="e.g. FSWD-M01"
                    maxLength={20}
                    required
                  />
                </label>

                <label className="batches-field">
                  <span>Select Course *</span>
                  <select
                    name="course"
                    value={form.course}
                    onChange={updateField}
                    required
                    disabled={coursesLoading}
                  >
                    <option value="">
                      {coursesLoading ? "Loading courses..." : "Choose a course"}
                    </option>
                  {courses
  .filter(
    (course) =>
      course.status === "active" || course._id === form.course
  )
  .map((course) => (
    <option key={course._id} value={course._id}>
      {course.name} ({course.code})
      {course.status === "inactive" ? " (Inactive)" : ""}
    </option>
  ))}
                  </select>
                </label>

                <label className="batches-field">
                  <span>Start Date *</span>
                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={updateField}
                    required
                  />
                </label>

                <label className="batches-field">
                  <span>End Date *</span>
                  <input
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={updateField}
                    min={form.startDate || undefined}
                    required
                  />
                </label>

                <label className="batches-field">
                  <span>Class Start Time *</span>
                  <input
                    type="time"
                    name="startTime"
                    value={form.startTime}
                    onChange={updateField}
                    required
                  />
                </label>

                <label className="batches-field">
                  <span>Class End Time *</span>
                  <input
                    type="time"
                    name="endTime"
                    value={form.endTime}
                    onChange={updateField}
                    min={form.startTime || undefined}
                    required
                  />
                </label>

                <label className="batches-field batches-field-full">
                  <span>Maximum Students *</span>
                  <input
                    type="number"
                    name="maxStudents"
                    value={form.maxStudents}
                    onChange={updateField}
                    min="1"
                    step="1"
                    placeholder="e.g. 30"
                    required
                  />
                </label>

                <div className="batches-field batches-field-full">
                  <span>Class Days</span>
                  <div className="batches-days">
                    {WEEK_DAYS.map((day) => (
                      <button
                        type="button"
                        key={day}
                        className={
                          form.daysOfWeek.includes(day) ? "selected" : ""
                        }
                        onClick={() => toggleDay(day)}
                      >
                        {day.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="batches-field batches-field-full">
                  <span>Description</span>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    placeholder="Add batch information or notes..."
                    rows={3}
                    maxLength={1000}
                  />
                </label>
              </div>

              <div className="batches-modal-footer">
                <button
                  type="button"
                  className="batches-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="batches-primary-btn"
                  disabled={saving || coursesLoading || courses.length === 0}
                >
                  {saving ? (
                    <ButtonLoader text="Saving..." />
                  ) : (
                    <>
                      {modalMode === "create" ? (
                        <Plus size={17} />
                      ) : (
                        <CheckCircle2 size={17} />
                      )}
                      {modalMode === "create"
                        ? "Create Batch"
                        : "Save Changes"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch Details Modal */}
      {detailOpen && (
        <div
          className="batches-modal-backdrop"
          onMouseDown={() => setDetailOpen(false)}
        >
          <div
            className="batches-detail-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="batches-modal-header">
              <div>
                <span>BATCH INFORMATION</span>
                <h2>Batch Details</h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            {detailLoading ? (
              <div className="batches-detail-loading">
                <Skeleton type="card" count={2} />
              </div>
            ) : selectedBatch ? (
              <>
                <div className="batches-detail-title">
                  <div className="batches-detail-icon">
                    <Layers size={27} />
                  </div>
                  <div>
                    <h3>{selectedBatch.name}</h3>
                    <span>{selectedBatch.code}</span>
                  </div>
                  <span
                    className={`batches-status ${getStatusClass(selectedBatch.status)}`}
                  >
                    <span />
                    {selectedBatch.status}
                  </span>
                </div>

                <div className="batches-detail-grid">
                  <div className="batches-detail-item">
                    <BookOpen size={18} />
                    <div>
                      <span>Course</span>
                      <strong>{selectedBatch.course?.name || "—"}</strong>
                    </div>
                  </div>

                  <div className="batches-detail-item">
                    <Users size={18} />
                    <div>
                      <span>Student Capacity</span>
                      <strong>
                        {selectedBatch.enrolledStudents || 0}/
                        {selectedBatch.maxStudents}
                      </strong>
                    </div>
                  </div>

                  <div className="batches-detail-item">
                    <CalendarDays size={18} />
                    <div>
                      <span>Start Date</span>
                      <strong>{formatDate(selectedBatch.startDate)}</strong>
                    </div>
                  </div>

                  <div className="batches-detail-item">
                    <CalendarDays size={18} />
                    <div>
                      <span>End Date</span>
                      <strong>{formatDate(selectedBatch.endDate)}</strong>
                    </div>
                  </div>

                  <div className="batches-detail-item">
                    <Clock size={18} />
                    <div>
                      <span>Class Timing</span>
                      <strong>
                        {formatTime(selectedBatch.startTime)} –{" "}
                        {formatTime(selectedBatch.endTime)}
                      </strong>
                    </div>
                  </div>

                  <div className="batches-detail-item">
                    <Users size={18} />
                    <div>
                      <span>Available Seats</span>
                      <strong>
                        {selectedBatch.availableSeats ?? "—"}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="batches-detail-days">
                  <span>Class Days</span>
                  <p>
                    {selectedBatch.daysOfWeek?.length
                      ? selectedBatch.daysOfWeek.join(", ")
                      : "No class days specified."}
                  </p>
                </div>

                <div className="batches-description">
                  <span>Description</span>
                  <p>
                    {selectedBatch.description ||
                      "No description has been added for this batch."}
                  </p>
                </div>

                <div className="batches-modal-footer">
                  <button
                    type="button"
                    className="batches-cancel-btn"
                    onClick={() => setDetailOpen(false)}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="batches-primary-btn"
                    onClick={() => {
                      setDetailOpen(false);
                      openEditModal(selectedBatch._id);
                    }}
                  >
                    <Pencil size={16} />
                    Edit Batch
                  </button>
                </div>
              </>
            ) : (
              <div className="batches-empty">
                <AlertCircle size={25} />
                <p>Batch details could not be loaded.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default Batches;
