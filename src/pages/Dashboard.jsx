import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getNotes } from '../services/noteService';
import NoteCard from '../components/NoteCard';
import { FiPlus, FiBookOpen, FiSearch, FiInbox } from 'react-icons/fi';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const { data, error } = await getNotes();
      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      toast.error('Gagal memuat catatan: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleDeleteSuccess = (deletedId) => {
    setNotes(notes.filter(note => note.id !== deletedId));
  };

  // Filter notes based on search term (by title or material)
  const filteredNotes = notes.filter(note => {
    const searchLower = searchTerm.toLowerCase();
    return (
      note.title.toLowerCase().includes(searchLower) ||
      note.material.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="container animate-fade-in-up" style={{ padding: '40px 20px' }}>
      {/* Hero Section */}
      <div className="hero-section">
        <h1 className="hero-title">Welcome to Edu Notes 📚</h1>
        <p className="hero-subtitle">
          Write, organize, and keep your study notes in one place.
        </p>
      </div>

      {/* Header Dashboard */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '32px'
      }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 700, margin: 0, background: 'linear-gradient(135deg, var(--primary) 0%, #be185d 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Catatan Belajar Saya
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
            Daftar ringkasan materi belajar yang telah Anda simpan
          </p>
        </div>

        <Link to="/add-note" className="btn btn-primary">
          <FiPlus size={20} />
          <span>Tambah Catatan</span>
        </Link>
      </div>

      {/* Search Bar (only show if there are notes) */}
      {notes.length > 0 && (
        <div style={{ position: 'relative', marginBottom: '28px', maxWidth: '450px' }}>
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)', display: 'flex' }}>
            <FiSearch size={18} />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Cari berdasarkan judul atau materi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '46px' }}
          />
        </div>
      )}

      {/* Main Content Area */}
      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Memuat catatan Anda...</p>
        </div>
      ) : filteredNotes.length > 0 ? (
        <div className="grid">
          {filteredNotes.map((note) => (
            <NoteCard 
              key={note.id} 
              note={note} 
              onDeleteSuccess={handleDeleteSuccess} 
            />
          ))}
        </div>
      ) : notes.length > 0 ? (
        // Search yields no result
        <div className="card text-center" style={{ padding: '48px 24px', marginTop: '20px' }}>
          <FiInbox size={48} style={{ color: 'var(--primary)', marginBottom: '16px' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>Catatan Tidak Ditemukan</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '8px 0 16px 0' }}>
            Tidak ada catatan yang cocok dengan kata kunci "{searchTerm}"
          </p>
          <button className="btn btn-secondary" onClick={() => setSearchTerm('')} style={{ display: 'inline-flex' }}>
            Hapus Pencarian
          </button>
        </div>
      ) : (
        // Empty state: no notes at all
        <div className="card text-center" style={{ padding: '64px 24px', marginTop: '20px', border: '2px dashed var(--secondary)', background: 'rgba(255, 255, 255, 0.6)' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: '#FFF0F6',
            color: 'var(--primary)',
            fontSize: '2.5rem',
            marginBottom: '20px',
            border: '1.5px solid var(--accent)'
          }}>
            <FiBookOpen />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Belum Ada Catatan</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '440px', margin: '8px auto 24px auto', fontSize: '0.95rem' }}>
            Buat catatan belajar digital pertama Anda sekarang! Anda juga dapat melampirkan gambar materi atau dokumen PDF.
          </p>
          <Link to="/add-note" className="btn btn-primary">
            <FiPlus size={20} />
            <span>Mulai Menulis Catatan</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
