import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

export default function TrackRequest() {
  const [phone, setPhone] = useState('');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const [publicStats, setPublicStats] = useState(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/analytics/public-stats`)
      .then(res => res.json())
      .then(data => setPublicStats(data))
      .catch(console.error);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSearched(true);
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/requests/phone/${phone}`);
      if (!response.ok) throw new Error('Failed to fetch tracking data');
      const data = await response.json();
      setComplaints(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-gradient" style={{marginBottom: '2rem'}}>Track My Complaints</h1>
      
      {publicStats && (
        <div className="glass-panel" style={{marginBottom: '2rem', background: 'var(--bg-card)'}}>
          <h3 style={{marginBottom: '1rem', color: 'var(--text-main)'}}>Public Transparency Dashboard</h3>
          <p style={{color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem'}}>
            CivicPulse AI tracks civic issues across the country. Here is a real-time anonymized snapshot of our collective progress.
          </p>
          <div className="metrics-grid">
            <div style={{background: 'rgba(0,0,0,0.05)', padding: '1rem', borderRadius: '8px', textAlign: 'center'}}>
              <div style={{fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)'}}>{publicStats.total_requests}</div>
              <div style={{color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase'}}>Total Requests</div>
            </div>
            <div style={{background: 'rgba(0,0,0,0.05)', padding: '1rem', borderRadius: '8px', textAlign: 'center'}}>
              <div style={{fontSize: '2rem', fontWeight: 'bold', color: 'var(--low)'}}>{publicStats.resolved_requests}</div>
              <div style={{color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase'}}>Requests Resolved</div>
            </div>
            <div style={{background: 'rgba(0,0,0,0.05)', padding: '1rem', borderRadius: '8px', textAlign: 'center'}}>
              <div style={{fontSize: '1rem', fontWeight: 'bold', color: 'var(--high)', marginBottom: '0.5rem'}}>Top Issues</div>
              {publicStats.top_categories.map(c => (
                <div key={c._id} style={{fontSize: '0.875rem', color: 'var(--text-muted)'}}>{c._id} ({c.count})</div>
              ))}
            </div>
          </div>
          
          {publicStats.timeSeries && publicStats.timeSeries.length > 0 && (
            <div style={{marginTop: '2rem'}}>
              <h4 style={{marginBottom: '1rem', color: 'var(--text-main)', textAlign: 'center'}}>Complaint Volume (Last 7 Days)</h4>
              <div style={{height: '250px', width: '100%'}}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={publicStats.timeSeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="var(--primary)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}
      
      <div className="glass-panel" style={{maxWidth: '800px', margin: '0 auto'}}>
        <form onSubmit={handleSearch} style={{display: 'flex', gap: '1rem', marginBottom: '2rem'}}>
          <input 
            required 
            type="tel" 
            className="form-control" 
            style={{flex: 1}}
            placeholder="Enter your phone number..." 
            value={phone} 
            onChange={(e) => setPhone(e.target.value)} 
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Search size={18} />
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {error && <div style={{color: '#ef4444', marginBottom: '1rem'}}>{error}</div>}

        {searched && !loading && complaints.length === 0 && (
          <p style={{textAlign: 'center', color: 'var(--text-muted)'}}>No complaints found for this number.</p>
        )}

        <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
          {complaints.map((c) => (
            <div key={c.request_id} style={{background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem'}}>
                <div>
                  <h3 style={{margin: '0 0 0.5rem 0'}}>{c.category} Issue</h3>
                  <span style={{fontSize: '0.875rem', color: 'var(--text-muted)'}}>ID: {c.request_id}</span>
                </div>
                <span className={`badge badge-${c.status === 'Resolved' ? 'low' : 'high'}`}>{c.status}</span>
              </div>
              <p style={{margin: '0 0 1rem 0'}}><strong>Original:</strong> {c.original_text}</p>
              {c.translated_text && c.translated_text !== c.original_text && (
                <p style={{margin: '0 0 1rem 0', color: 'var(--text-muted)'}}><strong>Translation:</strong> {c.translated_text}</p>
              )}
              <div style={{fontSize: '0.875rem', color: 'var(--text-muted)'}}>
                <strong>Submitted on:</strong> {new Date(c.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
