import React, { useState } from 'react';
import { FiCalendar, FiFileText, FiTrash2, FiTag } from 'react-icons/fi';
import { deleteNote } from '../services/noteService';
import { toast } from 'react-toastify';

const NoteCard = ({ note, onDeleteSuccess }) => {
  const [deleting, setDeleting] = useState(false);
  
  const isImage = note.file_type?.startsWith('image/') || 
    (note.file_url && /\.(jpg|jpeg|png|gif|webp)$/i.test(note.file_url));
    
  const isPdf = note.file_type === 'application/pdf' || 
    (note.file_url && /\.pdf$/i.test(note.file_url));

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus catatan "${note.title}"?`)) {
      return;
    }

    setDeleting(true);
    try {
      const { success, error } = await deleteNote(note.id, note.file_url);
      if (!success) throw error;
      toast.success('Catatan berhasil dihapus!');
      if (onDeleteSuccess) {
        onDeleteSuccess(note.id);
      }
    } catch (error) {
      toast.error('Gagal menghapus catatan: ' + error.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="card" style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      height: '100%',
      position: 'relative',
      opacity: deleting ? 0.6 : 1,
      pointerEvents: deleting ? 'none' : 'auto'
    }}>
      <div>
        {/* Header/Material Tag */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'var(--accent-pastel)',
            color: 'var(--accent-deep)',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: 600
          }}>
            <FiTag size={12} />
            {note.material}
          </span>
          
          <button 
            onClick={handleDelete}
            style={{
              background: 'transparent',
              color: 'var(--text-light)',
              padding: '4px',
              borderRadius: '6px',
              fontSize: '1.1rem'
            }}
            className="delete-btn"
            title="Hapus Catatan"
          >
            <FiTrash2 style={{ transition: 'color 0.2s' }} onMouseOver={(e) => e.target.style.color = '#c62828'} onMouseOut={(e) => e.target.style.color = 'var(--text-light)'} />
          </button>
        </div>

        {/* Title & Content */}
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>
          {note.title}
        </h3>
        
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.95rem',
          whiteSpace: 'pre-wrap',
          marginBottom: '16px',
          wordBreak: 'break-word'
        }}>
          {note.content}
        </p>

        {/* File Preview */}
        {note.file_url && (
          <div style={{ marginBottom: '16px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            {isImage ? (
              <img 
                src={note.file_url} 
                alt={note.title} 
                style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', display: 'block' }}
              />
            ) : isPdf ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                background: '#f8fafc',
                gap: '10px'
              }}>
                <FiFileText size={40} style={{ color: '#c62828' }} />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Dokumen PDF</span>
                <a 
                  href={note.file_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.85rem',
                    borderRadius: '8px',
                    gap: '4px'
                  }}
                >
                  Lihat PDF
                </a>
              </div>
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '12px',
                background: '#f8fafc'
              }}>
                <a href={note.file_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.85rem', color: 'var(--primary-deep)', fontWeight: 500, textDecoration: 'underline' }}>
                  Lihat Lampiran
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer / Date */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        color: 'var(--text-light)',
        fontSize: '0.8rem',
        borderTop: '1px solid #edf2f7',
        paddingTop: '12px',
        marginTop: '12px'
      }}>
        <FiCalendar size={14} />
        <span>{formatDate(note.created_at)}</span>
      </div>
    </div>
  );
};

export default NoteCard;
