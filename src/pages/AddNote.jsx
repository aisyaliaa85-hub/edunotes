import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { createNote } from '../services/noteService';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiUploadCloud, FiFile, FiCheck, FiTag, FiBook } from 'react-icons/fi';

const AddNote = () => {
  const [title, setTitle] = useState('');
  const [material, setMaterial] = useState('');
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Validate type (JPG, PNG, PDF)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error('Format file tidak didukung! Pilih JPG, PNG, atau PDF.');
      return;
    }

    // Validate size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      toast.error('Ukuran file terlalu besar! Maksimal 5MB.');
      return;
    }

    setFile(selectedFile);
  };

  const handleRemoveFile = (e) => {
    e.preventDefault();
    setFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !material || !content) {
      toast.error('Harap isi semua kolom wajib!');
      return;
    }

    if (!user) {
      toast.error('Sesi Anda telah berakhir. Silakan masuk kembali.');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const noteData = { title, material, content };
      const { data, error } = await createNote(noteData, file, user.id);
      
      if (error) throw error;
      
      toast.success('Catatan berhasil ditambahkan!');
      navigate('/');
    } catch (error) {
      toast.error('Gagal menambahkan catatan: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '700px', padding: '40px 20px' }}>
      <div style={{ marginBottom: '24px' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontWeight: 500 }}>
          <FiArrowLeft />
          <span>Kembali ke Dashboard</span>
        </Link>
      </div>

      <div className="card" style={{ padding: '32px' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 600, marginBottom: '24px', color: 'var(--text-primary)' }}>
          Tambah Catatan Baru
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Judul Catatan */}
          <div className="form-group">
            <label className="form-label" htmlFor="title">Judul Catatan *</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex' }}>
                <FiBook />
              </span>
              <input
                id="title"
                type="text"
                className="form-control"
                placeholder="Contoh: Belajar Rute React Router"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={loading}
                style={{ paddingLeft: '44px' }}
                required
              />
            </div>
          </div>

          {/* Materi / Subject */}
          <div className="form-group">
            <label className="form-label" htmlFor="material">Materi *</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex' }}>
                <FiTag />
              </span>
              <input
                id="material"
                type="text"
                className="form-control"
                placeholder="Contoh: Pemrograman Web / Fisika"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                disabled={loading}
                style={{ paddingLeft: '44px' }}
                required
              />
            </div>
          </div>

          {/* Isi Catatan */}
          <div className="form-group">
            <label className="form-label" htmlFor="content">Isi Catatan *</label>
            <textarea
              id="content"
              className="form-control"
              placeholder="Tulis ringkasan atau detail materi belajar Anda di sini..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {/* File Upload */}
          <div className="form-group">
            <label className="form-label">Unggah File (JPG/PNG/PDF) - Opsional</label>
            {!file ? (
              <div className="file-upload-wrapper">
                <FiUploadCloud size={36} style={{ color: '#b39ddb' }} />
                <p style={{ fontWeight: 500, fontSize: '0.95rem' }}>Klik atau seret file ke sini</p>
                <p style={{ color: 'var(--text-light)', fontSize: '0.8rem' }}>Mendukung JPG, PNG, atau PDF (Maks. 5MB)</p>
                <input
                  type="file"
                  className="file-upload-input"
                  onChange={handleFileChange}
                  accept=".jpg,.jpeg,.png,.pdf"
                  disabled={loading}
                />
              </div>
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                background: 'var(--accent-pastel)',
                borderRadius: '12px',
                border: '1px solid var(--accent-light)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
                  <FiFile style={{ color: 'var(--accent-deep)', flexShrink: 0 }} size={24} />
                  <div style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    <p style={{ fontWeight: 500, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{file.name}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  disabled={loading}
                  style={{
                    padding: '4px 8px',
                    fontSize: '0.8rem',
                    background: 'transparent',
                    color: 'var(--danger-text)',
                    border: '1px solid var(--danger-text)',
                    borderRadius: '6px'
                  }}
                >
                  Batal
                </button>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '12px', marginTop: '16px' }}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px', borderTopColor: '#fff', marginRight: '8px' }}></span>
                <span>Menyimpan Catatan & Mengunggah...</span>
              </>
            ) : (
              <>
                <FiCheck />
                <span>Simpan Catatan</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddNote;
