import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from 'lucide-react';
import api from '../api/axios';
import ApiClientFormModal from './components/ApiClientFormModal';
import ApiTokenRevealModal from './components/ApiTokenRevealModal';
import {
  closeAlert,
  confirmDeleteApiClient,
  confirmRegenerateApiToken,
  showErrorAlert,
  showLoadingAlert,
  systemToast,
} from './utils/systemAlerts';

const INITIAL_FILTERS = {
  search: '',
  status: '',
  page: 1,
};

const RootApiClients = () => {
  const [clients, setClients] = useState([]);
  const [summary, setSummary] = useState({ total: 0, aktif: 0, nonaktif: 0 });
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [searchDraft, setSearchDraft] = useState('');
  const [availableScopes, setAvailableScopes] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [liveMessage, setLiveMessage] = useState('');

  // Form Modal State
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    mode: 'create',
    client: null,
  });
  const [formServerErrors, setFormServerErrors] = useState({});
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  // Token Reveal Modal State
  const [revealState, setRevealState] = useState({
    isOpen: false,
    client: null,
    plainToken: '',
    isRegenerated: false,
  });

  const [busyClientId, setBusyClientId] = useState(null);
  const listAbortRef = useRef(null);

  const fetchScopes = useCallback(async () => {
    try {
      const res = await api.get('/root/api-clients/scopes');
      setAvailableScopes(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch {
      // Fallback: modal tetap bisa terbuka jika fetch scopes gagal sementara
    }
  }, []);

  const fetchClients = useCallback(async (activeFilters = filters) => {
    if (listAbortRef.current) {
      listAbortRef.current.abort();
    }
    const controller = new AbortController();
    listAbortRef.current = controller;

    try {
      setIsLoading(true);
      setLoadError(null);

      const params = {
        page: activeFilters.page || 1,
        per_page: 15,
        search: activeFilters.search || undefined,
        status: activeFilters.status || undefined,
      };

      const res = await api.get('/root/api-clients', {
        params,
        signal: controller.signal,
      });

      const pageData = res.data?.data || {};
      setClients(Array.isArray(pageData.data) ? pageData.data : []);
      setPagination({
        current_page: pageData.current_page || 1,
        last_page: pageData.last_page || 1,
        total: pageData.total || 0,
      });
      setSummary(res.data?.summary || { total: 0, aktif: 0, nonaktif: 0 });
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
      setLoadError(err?.response?.data?.message || 'Gagal memuat daftar aplikasi client API.');
    } finally {
      if (listAbortRef.current === controller) {
        setIsLoading(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    fetchScopes();
  }, [fetchScopes]);

  useEffect(() => {
    fetchClients(filters);
    return () => {
      if (listAbortRef.current) {
        listAbortRef.current.abort();
      }
    };
  }, [filters, fetchClients]);

  const handleOpenCreateModal = () => {
    setFormServerErrors({});
    setFormModalState({
      isOpen: true,
      mode: 'create',
      client: null,
    });
  };

  const handleOpenEditModal = (client) => {
    setFormServerErrors({});
    setFormModalState({
      isOpen: true,
      mode: 'edit',
      client,
    });
  };

  const handleCloseFormModal = () => {
    setFormServerErrors({});
    setFormModalState((prev) => ({
      ...prev,
      isOpen: false,
    }));
  };

  const handleFormSubmit = async (payload) => {
    try {
      setIsSubmittingForm(true);
      setFormServerErrors({});

      if (formModalState.mode === 'edit' && formModalState.client) {
        const res = await api.put(`/root/api-clients/${formModalState.client.client_id}`, payload);
        handleCloseFormModal();
        setLiveMessage(`Client ${payload.nama_aplikasi} diperbarui.`);
        systemToast({
          icon: 'success',
          title: res.data?.message || 'Client API berhasil diperbarui.',
        });
        fetchClients(filters);
      } else {
        const res = await api.post('/root/api-clients', payload);
        const createdClient = res.data?.data || null;
        const plainToken = res.data?.plain_token || '';

        handleCloseFormModal();
        setLiveMessage(`Client ${payload.nama_aplikasi} didaftarkan dan token diterbitkan.`);
        systemToast({
          icon: 'success',
          title: 'Client API berhasil didaftarkan.',
        });

        setRevealState({
          isOpen: true,
          client: createdClient,
          plainToken,
          isRegenerated: false,
        });

        fetchClients({ ...filters, page: 1 });
      }
    } catch (err) {
      if (err?.response?.status === 422 && err.response?.data?.errors) {
        setFormServerErrors(err.response.data.errors);
        return;
      }
      showErrorAlert({
        title: formModalState.mode === 'edit' ? 'Gagal Memperbarui Client' : 'Gagal Mendaftarkan Client',
        error: err,
      });
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleToggleStatus = async (client) => {
    try {
      setBusyClientId(client.client_id);
      const res = await api.patch(`/root/api-clients/${client.client_id}/toggle-status`);
      const updated = res.data?.data;
      const nextStatus = updated?.status || (client.status === 'aktif' ? 'nonaktif' : 'aktif');

      setLiveMessage(`Status client ${client.nama_aplikasi} diubah menjadi ${nextStatus}.`);
      systemToast({
        icon: 'success',
        title: res.data?.message || `Status client diubah menjadi ${nextStatus}.`,
      });
      fetchClients(filters);
    } catch (err) {
      showErrorAlert({
        title: 'Gagal Mengubah Status Client',
        error: err,
      });
    } finally {
      setBusyClientId(null);
    }
  };

  const handleRegenerateToken = async (client) => {
    const confirmation = await confirmRegenerateApiToken(client);
    if (!confirmation.isConfirmed) return;

    try {
      setBusyClientId(client.client_id);
      showLoadingAlert('Menerbitkan Token Baru...', 'Mengganti hash token aktif dan menonaktifkan token lama.');
      const res = await api.post(`/root/api-clients/${client.client_id}/regenerate-token`);
      closeAlert();

      const updatedClient = res.data?.data || client;
      const plainToken = res.data?.plain_token || '';

      setLiveMessage(`Token baru untuk ${client.nama_aplikasi} berhasil diterbitkan.`);
      systemToast({
        icon: 'success',
        title: 'Token API baru berhasil diterbitkan.',
      });

      setRevealState({
        isOpen: true,
        client: updatedClient,
        plainToken,
        isRegenerated: true,
      });

      fetchClients(filters);
    } catch (err) {
      closeAlert();
      showErrorAlert({
        title: 'Gagal Menerbitkan Ulang Token',
        error: err,
      });
    } finally {
      setBusyClientId(null);
    }
  };

  const handleDeleteClient = async (client) => {
    const confirmation = await confirmDeleteApiClient(client);
    if (!confirmation.isConfirmed) return;

    try {
      setBusyClientId(client.client_id);
      showLoadingAlert('Menghapus Client API...', 'Mencabut akses token client dari sistem.');
      await api.delete(`/root/api-clients/${client.client_id}`);
      closeAlert();

      const nextPage =
        clients.length === 1 && pagination.current_page > 1
          ? pagination.current_page - 1
          : pagination.current_page;

      setLiveMessage(`Client ${client.nama_aplikasi} dihapus.`);
      systemToast({
        icon: 'success',
        title: 'Aplikasi client berhasil dihapus.',
      });

      if (nextPage !== filters.page) {
        setFilters((prev) => ({ ...prev, page: nextPage }));
      } else {
        fetchClients(filters);
      }
    } catch (err) {
      closeAlert();
      showErrorAlert({
        title: 'Gagal Menghapus Client API',
        error: err,
      });
    } finally {
      setBusyClientId(null);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setFilters((prev) => ({
      ...prev,
      search: searchDraft.trim(),
      page: 1,
    }));
  };

  const handleResetFilters = () => {
    setSearchDraft('');
    setFilters({ ...INITIAL_FILTERS });
    setLiveMessage('Filter daftar client API direset.');
  };

  const hasActiveFilters = Boolean(filters.search || filters.status);

  return (
    <div className="space-y-6 w-full">
      <div role="status" aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1">
            Manajemen API Token &amp; Client
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Kelola pendaftaran aplikasi eksternal dan pembatasan hak akses (scope) Bearer token untuk integrasi Machine-to-Machine pada ASN-CORPU.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="min-h-11 bg-teal-700 hover:bg-teal-800 text-white px-4 sm:px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-xs w-full sm:w-auto shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Daftarkan Client</span>
          </button>

          <button
            type="button"
            onClick={() => fetchClients(filters)}
            disabled={isLoading}
            aria-label="Muat ulang daftar client API"
            className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg bg-white hover:bg-slate-50 text-slate-700 transition-colors border border-slate-300 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-teal-700' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Ringkasan Kartu Atas */}
      <section aria-label="Ringkasan aplikasi client API" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Total Client Terdaftar
            </p>
            <p className="text-2xl font-bold text-slate-900 font-mono mt-1.5">
              {summary.total}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Aplikasi eksternal tercatat aktif maupun nonaktif
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
            <Server className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Client Aktif
            </p>
            <p className="text-2xl font-bold text-emerald-700 font-mono mt-1.5">
              {summary.aktif}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Token diizinkan mengakses endpoint sesuai scope
            </p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Client Nonaktif
            </p>
            <p className="text-2xl font-bold text-slate-800 font-mono mt-1.5">
              {summary.nonaktif}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Akses token ditolak sementara oleh Administrator
            </p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
            <ShieldOff className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Filter & Tabel Client */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                aria-label="Cari aplikasi client berdasarkan nama, kode, instansi, atau PIC"
                placeholder="Cari nama aplikasi, kode, instansi, atau PIC..."
                className="w-full min-h-11 pl-9 pr-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
              />
            </div>
            <button
              type="submit"
              className="min-h-11 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-900 text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Cari
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="filter-client-status" className="text-xs font-semibold text-slate-700">
              Status:
            </label>
            <select
              id="filter-client-status"
              value={filters.status}
              onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
              className="min-h-11 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
            >
              <option value="">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="min-h-11 px-3 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Error State */}
        {loadError && !isLoading && (
          <div className="p-8 text-center space-y-3" role="alert">
            <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-900">{loadError}</p>
            <button
              type="button"
              onClick={() => fetchClients(filters)}
              className="min-h-11 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors"
            >
              Coba Muat Ulang
            </button>
          </div>
        )}

        {/* Table State */}
        {!loadError && (
          <div
            tabIndex={0}
            role="region"
            aria-label="Daftar aplikasi client API terintegrasi"
            className="root-responsive-table-wrap relative"
          >
            {isLoading && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 min-h-40">
                <div className="inline-flex items-center gap-2.5 px-4 py-2.5 bg-white rounded-lg shadow-sm border border-slate-200 text-sm font-medium text-teal-800">
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Memuat daftar aplikasi client API...</span>
                </div>
              </div>
            )}

            <table className="root-responsive-table w-full text-left">
              <caption className="sr-only">
                Daftar aplikasi client API terintegrasi dan konfigurasi scope token
              </caption>
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Aplikasi &amp; Kode
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Instansi &amp; PIC
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Prefix Token
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Scope Diizinkan
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Terakhir Digunakan
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.length === 0 && !isLoading ? (
                  <tr className="root-table-empty-row">
                    <td colSpan={7} className="root-table-empty-cell px-6 py-12 text-center">
                      <KeyRound className="w-9 h-9 mx-auto text-slate-400 mb-2.5" aria-hidden="true" />
                      <p className="text-sm font-semibold text-slate-800">
                        {hasActiveFilters
                          ? 'Tidak ada aplikasi client yang cocok dengan filter pencarian.'
                          : 'Belum ada aplikasi client API yang didaftarkan.'}
                      </p>
                      <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                        {hasActiveFilters
                          ? 'Ubah kata kunci pencarian atau reset filter status untuk melihat seluruh client.'
                          : 'Daftarkan aplikasi eksternal pertama untuk menerbitkan Bearer token terbatas scope.'}
                      </p>
                      <div className="mt-4 flex items-center justify-center gap-2">
                        {hasActiveFilters ? (
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            className="min-h-11 px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                          >
                            Reset Filter
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleOpenCreateModal}
                            className="min-h-11 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white inline-flex items-center gap-1.5"
                          >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                            <span>Daftarkan Client Sekarang</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  clients.map((item) => {
                    const isBusy = busyClientId === item.client_id;
                    const scopes = Array.isArray(item.scopes) ? item.scopes : [];
                    return (
                      <tr key={item.client_id} className="hover:bg-slate-50/70 transition-colors">
                        <th scope="row" className="px-5 py-4 font-normal align-top">
                          <p className="font-bold text-slate-900 text-sm">
                            {item.nama_aplikasi}
                          </p>
                          <p className="text-xs font-mono text-teal-800 mt-0.5">
                            {item.kode_aplikasi}
                          </p>
                          {item.deskripsi && (
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2 max-w-xs" title={item.deskripsi}>
                              {item.deskripsi}
                            </p>
                          )}
                        </th>

                        <td data-label="Instansi & PIC" className="px-5 py-4 align-top">
                          <div className="text-right sm:text-left">
                            <p className="text-xs font-semibold text-slate-800">
                              {item.instansi_pemilik || '-'}
                            </p>
                            {(item.pic_nama || item.pic_kontak) && (
                              <p className="text-xs text-slate-600 mt-0.5">
                                {item.pic_nama || '-'}
                                {item.pic_kontak ? ` (${item.pic_kontak})` : ''}
                              </p>
                            )}
                          </div>
                        </td>

                        <td data-label="Prefix Token" className="px-5 py-4 align-top whitespace-nowrap">
                          <code className="px-2 py-1 rounded-md bg-slate-100 text-slate-800 border border-slate-200 font-mono text-xs">
                            {item.token_prefix}...
                          </code>
                        </td>

                        <td data-label="Scope Diizinkan" className="px-5 py-4 align-top">
                          <div className="flex flex-wrap justify-end sm:justify-start gap-1.5 max-w-xs">
                            {scopes.map((scope) => (
                              <span
                                key={scope}
                                className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 font-mono text-[11px] font-medium"
                              >
                                {scope}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td data-label="Status" className="px-5 py-4 align-top whitespace-nowrap">
                          {item.status === 'aktif' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Aktif</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
                              <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Nonaktif</span>
                            </span>
                          )}
                        </td>

                        <td data-label="Terakhir Digunakan" className="px-5 py-4 align-top font-mono text-xs text-slate-700 whitespace-nowrap">
                          {item.terakhir_digunakan_pada
                            ? new Date(item.terakhir_digunakan_pada).toLocaleString('id-ID')
                            : 'Belum pernah'}
                        </td>

                        <td data-label="Aksi" className="px-5 py-4 text-right whitespace-nowrap align-top">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(item)}
                              disabled={isBusy}
                              aria-label={`Edit ${item.nama_aplikasi}`}
                              className="min-h-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 hover:bg-slate-100 border border-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-40"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleStatus(item)}
                              disabled={isBusy}
                              aria-label={`${item.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'} ${item.nama_aplikasi}`}
                              className={`min-h-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-40 ${
                                item.status === 'aktif'
                                  ? 'bg-white text-amber-800 hover:bg-amber-50 border-amber-300'
                                  : 'bg-white text-emerald-800 hover:bg-emerald-50 border-emerald-300'
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{item.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRegenerateToken(item)}
                              disabled={isBusy}
                              aria-label={`Terbitkan ulang token untuk ${item.nama_aplikasi}`}
                              className="min-h-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-teal-800 hover:bg-teal-50 border border-teal-300 transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-40"
                            >
                              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Regenerate Token</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteClient(item)}
                              disabled={isBusy}
                              aria-label={`Hapus ${item.nama_aplikasi}`}
                              className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-lg text-rose-700 bg-white hover:bg-rose-50 border border-rose-300 transition-colors focus-visible:outline-2 focus-visible:outline-rose-700 disabled:opacity-40"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.total > 0 && (
          <div className="p-4 sm:p-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <span>
              Menampilkan{' '}
              <strong className="text-slate-900">
                {Math.min((pagination.current_page - 1) * 15 + 1, pagination.total)}
              </strong>{' '}
              s/d{' '}
              <strong className="text-slate-900">
                {Math.min(pagination.current_page * 15, pagination.total)}
              </strong>{' '}
              dari <strong className="text-slate-900">{pagination.total}</strong> client
            </span>

            {pagination.last_page > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pagination.current_page <= 1 || isLoading}
                  onClick={() => setFilters((prev) => ({ ...prev, page: pagination.current_page - 1 }))}
                  aria-label="Halaman sebelumnya"
                  className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="px-2.5 font-mono font-semibold text-slate-800">
                  {pagination.current_page} / {pagination.last_page}
                </span>
                <button
                  type="button"
                  disabled={pagination.current_page >= pagination.last_page || isLoading}
                  onClick={() => setFilters((prev) => ({ ...prev, page: pagination.current_page + 1 }))}
                  aria-label="Halaman berikutnya"
                  className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Tambah / Edit Client */}
      <ApiClientFormModal
        isOpen={formModalState.isOpen}
        mode={formModalState.mode}
        initialClient={formModalState.client}
        availableScopes={availableScopes}
        serverErrors={formServerErrors}
        isSubmitting={isSubmittingForm}
        onClose={handleCloseFormModal}
        onSubmit={handleFormSubmit}
      />

      {/* Modal Tampil Token Sekali Saja */}
      <ApiTokenRevealModal
        isOpen={revealState.isOpen}
        client={revealState.client}
        plainToken={revealState.plainToken}
        isRegenerated={revealState.isRegenerated}
        onClose={() =>
          setRevealState({
            isOpen: false,
            client: null,
            plainToken: '',
            isRegenerated: false,
          })
        }
      />
    </div>
  );
};

export default RootApiClients;
