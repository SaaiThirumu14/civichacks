import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [assistantQuery, setAssistantQuery] = useState('');
  const [assistantResponse, setAssistantResponse] = useState(null);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const headers = { 'Authorization': `Bearer ${token}` };
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        
        const [reqRes, statsRes, hotspotsRes] = await Promise.all([
          fetch(`${apiUrl}/api/requests/admin`, { headers }),
          fetch(`${apiUrl}/api/analytics/dashboard/stats`, { headers }),
          fetch(`${apiUrl}/api/analytics/hotspots`, { headers })
        ]);

        if (reqRes.status === 401) {
          localStorage.removeItem('adminToken');
          navigate('/login');
          return;
        }

        if (!reqRes.ok || !statsRes.ok || !hotspotsRes.ok) {
          throw new Error('Failed to fetch dashboard data');
        }

        const complaintsData = await reqRes.json();
        const statsData = await statsRes.json();
        const hotspotsData = await hotspotsRes.json();

        setComplaints(complaintsData);
        setStats(statsData);
        setHotspots(hotspotsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const fetchRecommendation = async (state, district) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:8000/api/analytics/recommendations/${encodeURIComponent(state)}/${encodeURIComponent(district)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setRecommendation(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAskAssistant = async () => {
    if (!assistantQuery.trim()) return;
    
    setAssistantLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:8000/api/analytics/assistant`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ question: assistantQuery })
      });
      const data = await response.json();
      setAssistantResponse(data.answer);
    } catch (e) {
      console.error(e);
      setAssistantResponse("Sorry, I encountered an error answering your question.");
    } finally {
      setAssistantLoading(false);
    }
  };

  if (loading) {
    return <div style={{textAlign: 'center', padding: '3rem'}}>Loading dashboard data...</div>;
  }

  if (error) {
    return <div style={{textAlign: 'center', padding: '3rem', color: '#ef4444'}}>Error: {error}</div>;
  }

  return (
    <div>
      <h1 className="text-gradient" style={{marginBottom: '2rem'}}>Policymaker Dashboard</h1>
      
      {/* Overview Metrics */}
      <div style={{marginBottom: '2rem'}}>
        <h3 style={{color: 'var(--text-muted)'}}>National Overview</h3>
        <div className="metrics-grid" style={{marginTop: '1rem'}}>
          <div className="glass-panel metric-card">
            <div className="metric-label">Total Requests</div>
            <div className="metric-value">{stats?.total || 0}</div>
          </div>
          <div className="glass-panel metric-card">
            <div className="metric-label">Critical / High</div>
            <div className="metric-value" style={{color: 'var(--critical)'}}>
              {complaints.filter(c => c.urgency === 'Critical' || c.urgency === 'High').length}
            </div>
          </div>
          <div className="glass-panel metric-card">
            <div className="metric-label">In Progress</div>
            <div className="metric-value" style={{color: 'var(--primary)'}}>{stats?.inProgress || 0}</div>
          </div>
          <div className="glass-panel metric-card">
            <div className="metric-label">Resolved</div>
            <div className="metric-value" style={{color: 'var(--low)'}}>{stats?.resolved || 0}</div>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      {stats && (
        <div className="metrics-grid" style={{marginBottom: '2rem'}}>
          <div className="glass-panel">
            <h3 style={{marginBottom: '1rem'}}>Complaint Volume (Last 7 Days)</h3>
            <div style={{height: '250px'}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.timeSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--primary)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="glass-panel">
            <h3 style={{marginBottom: '1rem'}}>Language Distribution</h3>
            <div style={{height: '250px'}}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.languageDistribution}
                    dataKey="count"
                    nameKey="_id"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {stats.languageDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Hotspots Section */}
      <div className="glass-panel" style={{marginBottom: '2rem'}}>
        <h3 style={{marginBottom: '1rem'}}>AI Policymaker Assistant</h3>
        <div style={{background: 'var(--bg-main)', padding: '1.5rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid var(--border-glass)'}}>
          <p style={{color: 'var(--text-muted)'}}>
            <em>"Hello Policymaker. You can ask me questions about infrastructure gaps or priority areas in natural language. My answers are strictly grounded in our stored data."</em>
          </p>
          {assistantResponse && (
            <div style={{marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-glass)', color: 'var(--text-main)', whiteSpace: 'pre-wrap'}}>
              <strong>AI:</strong> {assistantResponse}
            </div>
          )}
        </div>
        <div style={{display: 'flex', gap: '1rem'}}>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Ask a question... (e.g. 'Which districts in Tamil Nadu have the worst water infrastructure gap?')" 
            value={assistantQuery}
            onChange={(e) => setAssistantQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAskAssistant()}
          />
          <button className="btn btn-primary" onClick={handleAskAssistant} disabled={assistantLoading}>
            {assistantLoading ? 'Thinking...' : 'Ask AI'}
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{marginBottom: '2rem'}}>
        <h3 style={{marginBottom: '1rem'}}>Priority Investment Hotspots</h3>
        <p style={{color: 'var(--text-muted)', marginBottom: '1rem'}}>
          Districts ranked deterministically based on citizen demand, infrastructure gap, and vulnerability.
        </p>
        <div style={{overflowX: 'auto', marginBottom: '1rem'}}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>State</th>
                <th>District</th>
                <th>Priority Score</th>
                <th>Level</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {hotspots.length === 0 ? (
                <tr><td colSpan="6" style={{textAlign: 'center'}}>No hotspots data available. (Run seed script)</td></tr>
              ) : (
                hotspots.map((row, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{row.state}</td>
                    <td>{row.district}</td>
                    <td>{row.priority_score}</td>
                    <td>
                      <span className={`badge ${row.priority_score >= 75 ? 'badge-critical' : row.priority_score >= 50 ? 'badge-high' : 'badge-medium'}`}>
                        {row.priority_score >= 75 ? 'Critical' : row.priority_score >= 50 ? 'High' : 'Medium'}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn btn-primary" 
                        style={{padding: '0.25rem 0.75rem', fontSize: '0.875rem'}}
                        onClick={() => fetchRecommendation(row.state, row.district)}
                      >
                        Generate AI Plan
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {recommendation && (
          <div style={{background: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--primary)', padding: '1.5rem', borderRadius: '8px'}}>
            <h4 style={{display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)'}}>
              🤖 AI Recommendation Generated
            </h4>
            <p><strong>Project:</strong> {recommendation.recommended_project}</p>
            <p><strong>Rationale:</strong> {recommendation.rationale}</p>
            <p><strong>Estimated Beneficiaries:</strong> {recommendation.estimated_beneficiaries}</p>
            <hr style={{margin: '1rem 0', borderColor: 'var(--border-glass)'}} />
            <small style={{color: 'var(--text-muted)', fontStyle: 'italic'}}>
              {recommendation.disclaimer}
            </small>
          </div>
        )}
      </div>

      {/* Raw Complaints Table */}
      <div className="glass-panel" style={{marginBottom: '2rem'}}>
        <h3 style={{marginBottom: '1rem'}}>Recent Citizen Requests</h3>
        
        <div style={{overflowX: 'auto'}}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Location</th>
                <th>Category</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{textAlign: 'center'}}>No requests found.</td>
                </tr>
              ) : (
                complaints.map(complaint => (
                  <tr key={complaint._id}>
                    <td>{new Date(complaint.created_at).toLocaleDateString()}</td>
                    <td>{complaint.name}</td>
                    <td>{complaint.location?.locality || complaint.location?.district || 'Unknown'}</td>
                    <td>{complaint.category}</td>
                    <td>
                      <span className={`badge badge-${complaint.urgency?.toLowerCase() || 'medium'}`}>
                        {complaint.urgency}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${complaint.status === 'Resolved' ? 'low' : 'high'}`}>
                        {complaint.status}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn btn-primary" 
                        style={{padding: '0.25rem 0.75rem', fontSize: '0.875rem'}}
                        onClick={() => setSelectedComplaint(complaint)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Details */}
      {selectedComplaint && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="glass-panel" style={{width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
              <h2 className="text-gradient" style={{margin: 0}}>Complaint Details</h2>
              <button 
                className="btn btn-primary" 
                onClick={() => setSelectedComplaint(null)}
                style={{padding: '0.5rem 1rem'}}
              >
                Close
              </button>
            </div>
            
            <div style={{display: 'grid', gap: '1rem'}}>
              <div>
                <strong style={{color: 'var(--text-muted)'}}>Citizen Name:</strong>
                <div>{selectedComplaint.name} (Ph: {selectedComplaint.phone_number})</div>
              </div>
              
              <div>
                <strong style={{color: 'var(--text-muted)'}}>Location:</strong>
                <div>
                  {selectedComplaint.location?.locality}, {selectedComplaint.location?.district}, {selectedComplaint.location?.state}
                </div>
              </div>

              <div>
                <strong style={{color: 'var(--text-muted)'}}>Category & Urgency:</strong>
                <div style={{display: 'flex', gap: '1rem', marginTop: '0.5rem'}}>
                  <span className="badge badge-medium">{selectedComplaint.category}</span>
                  <span className={`badge badge-${selectedComplaint.urgency?.toLowerCase() || 'medium'}`}>{selectedComplaint.urgency}</span>
                </div>
              </div>

              <div style={{background: 'var(--bg-main)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-glass)'}}>
                <strong style={{color: 'var(--text-muted)'}}>AI Summary:</strong>
                <div style={{marginTop: '0.5rem'}}>{selectedComplaint.summary}</div>
              </div>

              <div>
                <strong style={{color: 'var(--text-muted)'}}>Original Text ({selectedComplaint.detected_language}):</strong>
                <div style={{marginTop: '0.5rem', fontStyle: 'italic'}}>{selectedComplaint.original_text}</div>
              </div>

              {selectedComplaint.translated_text && selectedComplaint.translated_text !== selectedComplaint.original_text && (
                <div>
                  <strong style={{color: 'var(--text-muted)'}}>English Translation:</strong>
                  <div style={{marginTop: '0.5rem'}}>{selectedComplaint.translated_text}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
