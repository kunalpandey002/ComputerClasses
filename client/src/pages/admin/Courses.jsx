import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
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
  IndianRupee,
  Layers,
  CheckCircle2,
  XCircle,
  CalendarDays,
} from "lucide-react";

import api from "../../services/api";
import { Skeleton, ButtonLoader } from "../../components/common/Loader";
import "../../styles/Courses.css";

const initialForm = {
  name: "",
  code: "",
  category: "",
  duration: {
    value: "",
    unit: "months",
  },
  fees: "",
  description: "",
};

function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [statusUpdating, setStatusUpdating] = useState("");

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses", {
        params: {
          page,
          limit: 10,
          search: search.trim(),
          ...(status ? { status } : {}),
        },
      });

      const data = response.data;

      setCourses(data.courses || []);
      setTotal(data.total || 0);
      setPages(Math.max(data.pages || 1, 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load courses. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = setTimeout(fetchCourses, 350);
    return () => clearTimeout(timer);
  }, [fetchCourses]);

  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateDuration = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      duration: {
        ...previous.duration,
        [name]: value,
      },
    }));
  };

  const openCreateModal = () => {
    setModalMode("create");
    setForm(initialForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = async (courseId) => {
    setModalMode("edit");
    setFormError("");
    setForm(initialForm);
    setModalOpen(true);

    try {
      const response = await api.get(`/courses/${courseId}`);
      const course = response.data.course || response.data;

      setForm({
        name: course.name || "",
        code: course.code || "",
        category: course.category || "",
        duration: {
          value: course.duration?.value ?? "",
          unit: course.duration?.unit || "months",
        },
        fees: course.fees ?? "",
        description: course.description || "",
      });
    } catch (err) {
      setModalOpen(false);
      setError(
        err.response?.data?.message || "Unable to load course details."
      );
    }
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const durationValue = Number(form.duration.value);
    const feesValue = Number(form.fees);

    if (!form.name.trim() || !form.code.trim() || !form.category.trim()) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(durationValue) || durationValue < 1) {
      setFormError("Course duration must be at least 1.");
      return;
    }

    if (!Number.isFinite(feesValue) || feesValue < 0) {
      setFormError("Please enter a valid course fee.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      category: form.category.trim(),
      duration: {
        value: durationValue,
        unit: form.duration.unit,
      },
      fees: feesValue,
      description: form.description.trim(),
    };

    try {
      setSaving(true);

      if (modalMode === "create") {
        const response = await api.post("/courses", payload);
        setSuccessMessage(
          response.data.message || "Course created successfully."
        );
      } else {
        const response = await api.put(
          `/courses/${selectedCourse?._id}`,
          payload
        );
        setSuccessMessage(
          response.data.message || "Course updated successfully."
        );
      }

      setModalOpen(false);
      setForm(initialForm);
      setPage(1);

      // Refresh after a successful create or update.
      if (page === 1) {
        fetchCourses();
      }
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to save course. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleViewCourse = async (courseId) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setSelectedCourse(null);

    try {
      const response = await api.get(`/courses/${courseId}`);
      setSelectedCourse(response.data.course || response.data);
    } catch (err) {
      setDetailOpen(false);
      setError(
        err.response?.data?.message || "Unable to load course details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusChange = async (course) => {
    const nextStatus = course.status === "active" ? "inactive" : "active";

    try {
      setStatusUpdating(course._id);
      setError("");
      setSuccessMessage("");

      const response = await api.patch(`/courses/${course._id}/status`, {
        status: nextStatus,
      });

      setSuccessMessage(
        response.data.message ||
          `Course marked ${nextStatus} successfully.`
      );

      fetchCourses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update course status."
      );
    } finally {
      setStatusUpdating("");
    }
  };

  const formatDuration = (duration) => {
    if (!duration?.value) return "—";

    const unit = duration.unit || "months";
    const label = duration.value === 1 ? unit.replace(/s$/, "") : unit;

    return `${duration.value} ${label}`;
  };

  const formatFees = (fees) => {
    return `₹${Number(fees || 0).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const startItem = total === 0 ? 0 : (page - 1) * 10 + 1;
  const endItem = Math.min(page * 10, total);

  return (
    <section className="courses-page">
      <div className="courses-heading">
        <div>
          <span className="courses-eyebrow">ACADEMIC MANAGEMENT</span>
          <h1>Course Management</h1>
          <p>Create, organise and manage the courses offered by your institute.</p>
        </div>

        <button className="courses-primary-btn" onClick={openCreateModal}>
          <Plus size={18} />
          <span>Add New Course</span>
        </button>
      </div>

      {successMessage && (
        <div className="courses-alert courses-alert-success">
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
        <div className="courses-alert courses-alert-error">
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

      <div className="courses-summary">
        <div className="courses-summary-icon">
          <BookOpen size={22} />
        </div>
        <div>
          <span>Total Courses</span>
          <strong>{loading ? "—" : total}</strong>
        </div>
      </div>

      <div className="courses-toolbar">
        <div className="courses-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search by course name, code or category..."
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
          className="courses-filter"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          className="courses-refresh-btn"
          type="button"
          onClick={fetchCourses}
          disabled={loading}
          title="Refresh courses"
        >
          <RefreshCw size={17} className={loading ? "courses-spinning" : ""} />
        </button>
      </div>

      <div className="courses-table-card">
        <div className="courses-table-heading">
          <div>
            <h2>All Courses</h2>
            <p>Manage your institute's course catalogue.</p>
          </div>
          <span className="courses-count">{total} Records</span>
        </div>

        {loading ? (
          <div className="courses-loading">
            <Skeleton type="card" count={3} />
          </div>
        ) : courses.length === 0 ? (
          <div className="courses-empty">
            <div className="courses-empty-icon">
              <BookOpen size={28} />
            </div>
            <h3>No courses found</h3>
            <p>
              {search || status
                ? "Try changing your search or filter."
                : "Start by adding your first course."}
            </p>
            {!search && !status && (
              <button
                className="courses-primary-btn"
                onClick={openCreateModal}
              >
                <Plus size={17} />
                Add Course
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="courses-table-wrap">
              <table className="courses-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Category</th>
                    <th>Duration</th>
                    <th>Course Fees</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.map((course) => (
                    <tr key={course._id}>
                      <td>
                        <div className="courses-name-cell">
                          <div className="courses-row-icon">
                            <BookOpen size={18} />
                          </div>
                          <div>
                            <strong>{course.name}</strong>
                            <span>{course.code}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="courses-category">
                          {course.category}
                        </span>
                      </td>

                      <td>{formatDuration(course.duration)}</td>

                      <td className="courses-fee">
                        {formatFees(course.fees)}
                      </td>

                      <td>
                        <button
                          type="button"
                          className={`courses-status ${
                            course.status === "active"
                              ? "status-active"
                              : "status-inactive"
                          }`}
                          onClick={() => handleStatusChange(course)}
                          disabled={statusUpdating === course._id}
                          title="Click to change status"
                        >
                          {statusUpdating === course._id ? (
                            "Updating..."
                          ) : (
                            <>
                              <span />
                              {course.status === "active"
                                ? "Active"
                                : "Inactive"}
                            </>
                          )}
                        </button>
                      </td>

                      <td>
                        <div className="courses-actions">
                          <button
                            type="button"
                            title="View course"
                            onClick={() => handleViewCourse(course._id)}
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            type="button"
                            title="Edit course"
                            onClick={() => {
                              setSelectedCourse(course);
                              openEditModal(course._id);
                            }}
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

            <div className="courses-pagination">
              <span>
                Showing <strong>{startItem}-{endItem}</strong> of{" "}
                <strong>{total}</strong> courses
              </span>

              <div className="courses-page-controls">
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

      {/* Add / Edit Course Modal */}
      {modalOpen && (
        <div className="courses-modal-backdrop" onMouseDown={closeModal}>
          <div
            className="courses-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="courses-modal-header">
              <div>
                <span>COURSE DETAILS</span>
                <h2>
                  {modalMode === "create" ? "Add New Course" : "Edit Course"}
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
                <div className="courses-form-error">
                  <AlertCircle size={17} />
                  {formError}
                </div>
              )}

              <div className="courses-form-grid">
                <label className="courses-field courses-field-full">
                  <span>Course Name *</span>
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="e.g. Full Stack Web Development"
                    maxLength={100}
                    required
                  />
                </label>

                <label className="courses-field">
                  <span>Course Code *</span>
                  <input
                    name="code"
                    value={form.code}
                    onChange={updateField}
                    placeholder="e.g. FSWD-01"
                    maxLength={20}
                    required
                  />
                </label>

                <label className="courses-field">
                  <span>Category *</span>
                  <input
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    placeholder="e.g. Programming"
                    maxLength={60}
                    required
                  />
                </label>

                <label className="courses-field">
                  <span>Duration *</span>
                  <input
                    type="number"
                    name="value"
                    min="1"
                    step="1"
                    value={form.duration.value}
                    onChange={updateDuration}
                    placeholder="e.g. 6"
                    required
                  />
                </label>

                <label className="courses-field">
                  <span>Duration Unit *</span>
                  <select
                    name="unit"
                    value={form.duration.unit}
                    onChange={updateDuration}
                    required
                  >
                    <option value="days">Days</option>
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </select>
                </label>

                <label className="courses-field courses-field-full">
                  <span>Course Fees (₹) *</span>
                  <input
                    type="number"
                    name="fees"
                    min="0"
                    step="0.01"
                    value={form.fees}
                    onChange={updateField}
                    placeholder="Enter course fees"
                    required
                  />
                </label>

                <label className="courses-field courses-field-full">
                  <span>Description</span>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    placeholder="Write a short description about this course..."
                    rows={4}
                    maxLength={1000}
                  />
                </label>
              </div>

              <div className="courses-modal-footer">
                <button
                  type="button"
                  className="courses-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="courses-primary-btn"
                  disabled={saving}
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
                        ? "Create Course"
                        : "Save Changes"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Course Details Modal */}
      {detailOpen && (
        <div
          className="courses-modal-backdrop"
          onMouseDown={() => setDetailOpen(false)}
        >
          <div
            className="courses-detail-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="courses-modal-header">
              <div>
                <span>COURSE INFORMATION</span>
                <h2>Course Details</h2>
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
              <div className="courses-detail-loading">
                <Skeleton type="card" count={2} />
              </div>
            ) : selectedCourse ? (
              <>
                <div className="courses-detail-title">
                  <div className="courses-detail-icon">
                    <BookOpen size={27} />
                  </div>
                  <div>
                    <h3>{selectedCourse.name}</h3>
                    <span>{selectedCourse.code}</span>
                  </div>
                  <span
                    className={`courses-status ${
                      selectedCourse.status === "active"
                        ? "status-active"
                        : "status-inactive"
                    }`}
                  >
                    <span />
                    {selectedCourse.status}
                  </span>
                </div>

                <div className="courses-detail-grid">
                  <div className="courses-detail-item">
                    <Layers size={18} />
                    <div>
                      <span>Category</span>
                      <strong>{selectedCourse.category || "—"}</strong>
                    </div>
                  </div>

                  <div className="courses-detail-item">
                    <Clock size={18} />
                    <div>
                      <span>Duration</span>
                      <strong>
                        {formatDuration(selectedCourse.duration)}
                      </strong>
                    </div>
                  </div>

                  <div className="courses-detail-item">
                    <IndianRupee size={18} />
                    <div>
                      <span>Course Fees</span>
                      <strong>{formatFees(selectedCourse.fees)}</strong>
                    </div>
                  </div>

                  <div className="courses-detail-item">
                    <CalendarDays size={18} />
                    <div>
                      <span>Created On</span>
                      <strong>{formatDate(selectedCourse.createdAt)}</strong>
                    </div>
                  </div>
                </div>

                <div className="courses-description">
                  <span>Description</span>
                  <p>
                    {selectedCourse.description ||
                      "No description has been added for this course."}
                  </p>
                </div>

                <div className="courses-modal-footer">
                  <button
                    type="button"
                    className="courses-cancel-btn"
                    onClick={() => setDetailOpen(false)}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="courses-primary-btn"
                    onClick={() => {
                      setDetailOpen(false);
                      setSelectedCourse(selectedCourse);
                      openEditModal(selectedCourse._id);
                    }}
                  >
                    <Pencil size={16} />
                    Edit Course
                  </button>
                </div>
              </>
            ) : (
              <div className="courses-empty">
                <AlertCircle size={25} />
                <p>Course details could not be loaded.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default Courses;