import React, { useState, useEffect } from 'react';
import { Send, CheckCircle } from 'lucide-react';

export default function CitizenRequest() {
  const [formData, setFormData] = useState({
    name: '',
    phone_number: '',
    language: 'English',
    state: '',
    district: '',
    locality: '',
    citizen_text: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  
  const [statesData, setStatesData] = useState({});
  const [languagesData, setLanguagesData] = useState([]);

  useEffect(() => {
    // Fetch static data
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL}/api/locations/states-districts`).then(res => res.json()),
      fetch(`${import.meta.env.VITE_API_URL}/api/locations/languages`).then(res => res.json())
    ]).then(([states, languages]) => {
      setStatesData(states);
      setLanguagesData(languages);
      setFormData(prev => ({ ...prev, language: 'en' }));
    }).catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'state') {
      setFormData({ ...formData, state: value, district: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/requests/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          location: {
            state: formData.state,
            district: formData.district,
            locality: formData.locality
          }
        })
      });
      if (!response.ok) throw new Error('Failed to submit request');
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentDistricts = formData.state ? statesData[formData.state] || [] : [];

  return (
    <div>
      <h1 className="text-gradient" style={{marginBottom: '2rem'}}>Citizen Development Request</h1>
      
      <div className="glass-panel" style={{maxWidth: '800px', margin: '0 auto'}}>
        {result ? (
          <div style={{textAlign: 'center', padding: '2rem'}}>
            <CheckCircle size={64} color="#10b981" style={{margin: '0 auto 1rem'}} />
            <h2>Request Submitted Successfully!</h2>
            <p style={{color: 'var(--text-muted)', marginBottom: '2rem'}}>Your voice has been heard and processed by CivicPulse AI.</p>
            
            <div style={{background: 'var(--bg-main)', padding: '1.5rem', borderRadius: '8px', textAlign: 'left', marginBottom: '2rem'}}>
              <h3 style={{marginBottom: '1rem'}}>AI Analysis</h3>
              <p><strong>Request ID:</strong> {result.request_id}</p>
              <p><strong>Category:</strong> <span className="badge badge-high">{result.category}</span></p>
              <p><strong>Subcategory:</strong> {result.subcategory}</p>
              <p><strong>Urgency:</strong> <span className={`badge badge-${result.urgency?.toLowerCase() || 'medium'}`}>{result.urgency}</span></p>
              <p><strong>Status:</strong> {result.status}</p>
            </div>
            
            <button className="btn btn-primary" onClick={() => setResult(null)}>
              Submit Another Request
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{display: 'flex', gap: '1rem'}}>
              <div className="form-group" style={{flex: 1}}>
                <label className="form-label">Name</label>
                <input required type="text" name="name" className="form-control" placeholder="Your Name" value={formData.name} onChange={handleChange} />
              </div>
              <div className="form-group" style={{flex: 1}}>
                <label className="form-label">Phone Number</label>
                <input required type="tel" name="phone_number" className="form-control" placeholder="E.g., 9876543210" value={formData.phone_number} onChange={handleChange} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Language / மொழி / भाषा</label>
              <select name="language" className="form-control" value={formData.language} onChange={handleChange}>
                {languagesData.map(lang => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </div>
            
            <div style={{display: 'flex', gap: '1rem'}}>
              <div className="form-group" style={{flex: 1}}>
                <label className="form-label">State</label>
                <select required name="state" className="form-control" value={formData.state} onChange={handleChange}>
                  <option value="">Select State</option>
                  {Object.keys(statesData).map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{flex: 1}}>
                <label className="form-label">District</label>
                <select required name="district" className="form-control" value={formData.district} onChange={handleChange} disabled={!formData.state}>
                  <option value="">Select District</option>
                  {currentDistricts.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Locality / Village</label>
              <input required type="text" name="locality" className="form-control" placeholder="E.g., Anna Nagar" value={formData.locality} onChange={handleChange} />
            </div>
            
            <div className="form-group">
              <label className="form-label">Describe your problem / உங்கள் பிரச்சனையை விவரிக்கவும்</label>
              <textarea 
                required
                name="citizen_text" 
                className="form-control" 
                placeholder="Our street has no drinking water supply for the past 3 days..."
                value={formData.citizen_text}
                onChange={handleChange}
              ></textarea>
            </div>
            
            {error && <div style={{color: '#ef4444', marginBottom: '1rem'}}>{error}</div>}
            
            <button type="submit" className="btn btn-primary" disabled={loading} style={{width: '100%'}}>
              <Send size={18} />
              {loading ? 'Processing via AI...' : 'Submit Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
