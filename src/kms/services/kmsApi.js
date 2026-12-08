import api from '../../api/axios';
import { getToken } from '../../utils/auth';

const PUBLIC_REQUEST_CONFIG = {
  headers: {
    'X-Kms-Public': 'true',
  },
};

export const getApiOriginBase = () => {
  return (api.defaults.baseURL || 'http://localhost:8000/api').replace(/\/$/, '');
};

export const kmsApi = {
  // Public & Discovery
  getHome() {
    return api.get('/kms/public/home', PUBLIC_REQUEST_CONFIG);
  },
  getRepository(params = {}) {
    return api.get('/kms/public/knowledge', {
      ...PUBLIC_REQUEST_CONFIG,
      params,
    });
  },
  getKnowledgeDetail(slug) {
    return api.get(`/kms/public/knowledge/${encodeURIComponent(slug)}`, PUBLIC_REQUEST_CONFIG);
  },
  getCategories() {
    return api.get('/kms/public/categories', PUBLIC_REQUEST_CONFIG);
  },
  getTags(q = '') {
    return api.get('/kms/public/tags', {
      ...PUBLIC_REQUEST_CONFIG,
      params: q ? { q } : {},
    });
  },
  getGuidelines() {
    return api.get('/kms/public/guidelines', PUBLIC_REQUEST_CONFIG);
  },

  // Attachment preview & download URLs or blob fetch
  getAttachmentPreviewUrl(attachmentId) {
    const base = getApiOriginBase();
    const token = getToken();
    const query = token ? `?token=${encodeURIComponent(token)}` : '';
    return `${base}/kms/attachments/${encodeURIComponent(attachmentId)}/preview${query}`;
  },
  async downloadAttachment(attachmentId, fallbackFilename = 'dokumen-kms.pdf') {
    const response = await api.get(`/kms/attachments/${encodeURIComponent(attachmentId)}/download`, {
      ...PUBLIC_REQUEST_CONFIG,
      responseType: 'blob',
    });
    const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fallbackFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10000);
  },

  // User capabilities
  getCapabilities() {
    return api.get('/kms/me/capabilities');
  },

  // Contributor endpoints (Wave 4 UI)
  getMyContributions(params = {}) {
    return api.get('/kms/contributor/knowledge', { params });
  },
  getContributionDetail(id) {
    return api.get(`/kms/contributor/knowledge/${encodeURIComponent(id)}`);
  },
  createDraft(payload) {
    return api.post('/kms/contributor/knowledge', payload);
  },
  updateContribution(id, payload) {
    return api.post(`/kms/contributor/knowledge/${encodeURIComponent(id)}`, payload);
  },
  deleteDraft(id) {
    return api.delete(`/kms/contributor/knowledge/${encodeURIComponent(id)}`);
  },
  uploadAttachment(id, formData) {
    return api.post(`/kms/contributor/knowledge/${encodeURIComponent(id)}/attachments`, formData);
  },
  uploadStatementLetter(id, file) {
    const fd = new FormData();
    fd.append('statement_letter', file);
    return api.post(`/kms/contributor/knowledge/${encodeURIComponent(id)}/statement-letter`, fd);
  },
  deleteAttachment(attachmentId) {
    return api.delete(`/kms/contributor/attachments/${encodeURIComponent(attachmentId)}`);
  },
  submitContribution(id, contributorNotes = '') {
    return api.post(`/kms/contributor/knowledge/${encodeURIComponent(id)}/submit`, {
      contributor_notes: contributorNotes || null,
    });
  },
  resubmitContribution(id, revisionSummary, contributorNotes = '') {
    return api.post(`/kms/contributor/knowledge/${encodeURIComponent(id)}/resubmit`, {
      revision_summary: revisionSummary,
      contributor_notes: contributorNotes || null,
    });
  },
  reopenRejected(id) {
    return api.post(`/kms/contributor/knowledge/${encodeURIComponent(id)}/reopen`);
  },
  getContributionHistory(id) {
    return api.get(`/kms/contributor/knowledge/${encodeURIComponent(id)}/history`);
  },

  // Reviewer SME endpoints
  getReviewerAssignments(params = {}) {
    return api.get('/kms/reviewer/assignments', { params });
  },
  getReviewerAssignmentDetail(reviewId) {
    return api.get(`/kms/reviewer/assignments/${encodeURIComponent(reviewId)}`);
  },
  startReview(reviewId) {
    return api.post(`/kms/reviewer/assignments/${encodeURIComponent(reviewId)}/start`);
  },
  evaluateReview(reviewId, payload) {
    return api.post(`/kms/reviewer/assignments/${encodeURIComponent(reviewId)}/evaluate`, payload);
  },

  // Admin BKPSDM endpoints
  getAdminDashboard() {
    return api.get('/kms/admin/dashboard');
  },
  getAdminActivityLogs(params = {}) {
    return api.get('/kms/admin/activity-logs', { params });
  },
  getAdminSubmissions(params = {}) {
    return api.get('/kms/admin/submissions', { params });
  },
  getAdminSubmissionDetail(id) {
    return api.get(`/kms/admin/submissions/${encodeURIComponent(id)}`);
  },
  assignReviewer(submissionId, payload) {
    return api.post(`/kms/admin/submissions/${encodeURIComponent(submissionId)}/assign-reviewer`, payload);
  },
  requestRevision(submissionId, revisionNote) {
    return api.post(`/kms/admin/submissions/${encodeURIComponent(submissionId)}/request-revision`, {
      revision_note: revisionNote,
    });
  },
  approveSubmission(submissionId, payload = {}) {
    return api.post(`/kms/admin/submissions/${encodeURIComponent(submissionId)}/approve`, payload);
  },
  rejectSubmission(submissionId, rejectionReason) {
    return api.post(`/kms/admin/submissions/${encodeURIComponent(submissionId)}/reject`, {
      rejection_reason: rejectionReason,
    });
  },
  publishKnowledge(knowledgeId) {
    return api.post(`/kms/admin/knowledge/${encodeURIComponent(knowledgeId)}/publish`);
  },
  archiveKnowledge(knowledgeId, reason = '') {
    return api.post(`/kms/admin/knowledge/${encodeURIComponent(knowledgeId)}/archive`, { reason });
  },
  restoreKnowledge(knowledgeId) {
    return api.post(`/kms/admin/knowledge/${encodeURIComponent(knowledgeId)}/restore`);
  },
  getAdminCategories() {
    return api.get('/kms/admin/categories');
  },
  createCategory(payload) {
    return api.post('/kms/admin/categories', payload);
  },
  updateCategory(id, payload) {
    return api.put(`/kms/admin/categories/${id}`, payload);
  },
  deleteCategory(id) {
    return api.delete(`/kms/admin/categories/${id}`);
  },
  getAdminReviewers() {
    return api.get('/kms/admin/reviewers');
  },
  getReviewerCandidates(q = '') {
    return api.get('/kms/admin/reviewers/candidates', { params: q ? { q } : {} });
  },
  addReviewer(payload) {
    return api.post('/kms/admin/reviewers', payload);
  },
  updateReviewer(id, payload) {
    return api.patch(`/kms/admin/reviewers/${id}`, payload);
  },
  getAdminGuidelines() {
    return api.get('/kms/admin/guidelines');
  },
  updateAdminGuideline(sectionKey, payload) {
    return api.put(`/kms/admin/guidelines/${encodeURIComponent(sectionKey)}`, payload);
  },
  updateAdminSettings(settings) {
    return api.put('/kms/admin/settings', { settings });
  },
};

export default kmsApi;
